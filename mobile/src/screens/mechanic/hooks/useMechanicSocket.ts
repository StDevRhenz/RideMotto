import { useState, useEffect, useRef } from "react";
import { initSocket, getSocket } from "../../../api/socketClient";
import { useAuthStore } from "../../../store/useAuthStore";
import { useRescueStore } from "../../../store/userescuestore";

export const useMechanicSocket = () => {
  const user = useAuthStore((state) => state.user);
  const [isSocketReady, setIsSocketReady] = useState(false);
  const [customerRequests, setCustomerRequests] = useState<any[]>([]);

  const {
    activeCustomer,
    isOnTheWay,
    isMechanicArrived: isArrived,
    customerLocation,
    completedFees,
    setActiveCustomer,
    setIsOnTheWay,
    setIsMechanicArrived,
    setCustomerLocation,
    setCompletedFees,
    resetMechanicRescue,
  } = useRescueStore();

  const activeCustomerRef = useRef<any>(null);
  useEffect(() => {
    activeCustomerRef.current = activeCustomer;
  }, [activeCustomer]);

  useEffect(() => {
    if (!user?.user_id) return;

    const socket = initSocket();

    const handleConnect = () => {
      setIsSocketReady(true);
      console.log("Mechanic connecting — user_id:", user?.user_id);
      socket.emit("user_register", {
        userId: user.user_id,
        role: "mechanic",
      });
      console.log("Mechanic registered:", user.user_id);
    };

    const handleDisconnect = () => {
      setIsSocketReady(false);
      console.log("Mechanic socket disconnected");
    };

    if (socket.connected) {
      handleConnect();
    } else {
      socket.on("connect", handleConnect);
    }

    socket.on("disconnect", handleDisconnect);

    // Session restore — kapag nag-restart ng app at may active job
    // Backend nag-emit nito kapag nag-register ulit yung mechanic
    socket.on("rejoin_session", (data) => {
      if (data.role === "mechanic" && data.activeJob) {
        console.log("Mechanic rejoined active job:", data.activeJob);
        // Store may laman na (persist) — basta i-ensure lang na naka-set ang isOnTheWay
        setIsOnTheWay(true);
      }
    });

    socket.on("new_customer_request", (data) => {
      console.log("New customer request:", data);
      setCustomerRequests((prev) => {
        if (prev.some((req) => req.customerId === data.customerId)) return prev;
        return [...prev, data];
      });
    });

    socket.on("pending_customer_requests", (data) => {
      console.log("Pending customer requests received:", data.requests);
      setCustomerRequests((prev) => {
        // Merge pending requests with existing ones, avoiding duplicates
        const existingIds = new Set(prev.map((req) => req.customerId));
        const newRequests = data.requests.filter(
          (req: any) => !existingIds.has(req.customerId)
        );
        return [...prev, ...newRequests];
      });
    });

    socket.on("customer_location_update", (data) => {
      if (activeCustomerRef.current?.customerId === data.customerId) {
        setCustomerLocation({ latitude: data.lat, longitude: data.lng });
      }
    });

    socket.on("customer_cancelled", (data) => {
      console.log("Customer cancelled:", data);
      if (activeCustomerRef.current?.customerId === data.customerId) {
        resetMechanicRescue();
      }
      setCustomerRequests((prev) =>
        prev.filter((req) => req.customerId !== data.customerId)
      );
    });

    socket.on("job_completed", (data) => {
      console.log("Job completed:", JSON.stringify(data));
      setCompletedFees({
        rescue_fee: data.rescueFee ?? 0,
        service_fee: data.serviceFee ?? 0,
      });
    });

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("rejoin_session");
      socket.off("new_customer_request");
      socket.off("pending_customer_requests");
      socket.off("customer_location_update");
      socket.off("customer_cancelled");
      socket.off("job_completed");
    };
  }, [user?.user_id]);

  const acceptRequest = (customer: any) => {
    if (!isSocketReady) throw new Error("Socket not ready");

    const socket = getSocket();
    socket.emit("accept_job", {
      customerId: customer.customerId,
      mechanicId: user?.user_id,
      mechanicName: user?.firstname || "Mechanic",
    });

    setActiveCustomer(customer);
    setCustomerLocation({ latitude: customer.lat, longitude: customer.lng });
    setIsOnTheWay(true);
    setIsMechanicArrived(false);
    setCustomerRequests((prev) =>
      prev.filter((req) => req.customerId !== customer.customerId)
    );

    console.log("Accepted job for customer:", customer.customerId);
  };

  const finishJob = (paymentData: {
    paymentMethod: string;
    paymentStatus: string;
    serviceFee: string;
    mechanicLat?: number;
    mechanicLng?: number;
  }) => {
    if (!isSocketReady) throw new Error("Socket not ready");

    const socket = getSocket();
    socket.emit("finish_job", {
      customerId: activeCustomerRef.current?.customerId,
      mechanicId: user?.user_id,
      trackingId: activeCustomerRef.current?.tracking_id,
      paymentMethod: paymentData.paymentMethod,
      paymentStatus: paymentData.paymentStatus,
      serviceFee: paymentData.serviceFee,
      mechanicLat: paymentData.mechanicLat,
      mechanicLng: paymentData.mechanicLng,
      mechanicName: user?.userName,
      completedAt: new Date().toISOString(),
    });

    resetMechanicRescue();
    console.log("Finished job");
  };

  const updateStatusArrived = () => {
    if (!isSocketReady || !activeCustomerRef.current)
      throw new Error("Socket not ready or no active customer");
    const socket = getSocket();
    socket.emit("update_status", {
      customerId: activeCustomerRef.current.customerId,
      mechanicId: user?.user_id,
      status: "arrived",
    });
    setIsMechanicArrived(true);
    console.log("Sent update_status: arrived");
  };

  const sendLocation = (lat: number, lng: number) => {
    if (!isSocketReady || !isOnTheWay) return;
    const socket = getSocket();
    socket.emit("send_location", {
      mechanicId: user?.user_id,
      lat,
      lng,
      role: "mechanic",
    });
  };

  return {
    isSocketReady,
    customerRequests,
    activeCustomer,
    customerLocation,
    isOnTheWay,
    isArrived,
    completedFees,
    acceptRequest,
    finishJob,
    sendLocation,
    updateStatusArrived,
  };
};