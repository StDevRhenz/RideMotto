import { useState, useEffect } from "react";
import { initSocket, getSocket } from "../../../api/socketClient";
import { useAuthStore } from "../../../store/useAuthStore";

export const useMechanicSocket = () => {
  const user = useAuthStore((state) => state.user);
  const [isSocketReady, setIsSocketReady] = useState(false);
  const [customerRequests, setCustomerRequests] = useState<any[]>([]);
  const [activeCustomer, setActiveCustomer] = useState<any>(null);
  const [customerLocation, setCustomerLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [isOnTheWay, setIsOnTheWay] = useState(false);
  const [isArrived, setIsArrived] = useState(false);               // ✅ para sa Finish Job visibility
  const [completedFees, setCompletedFees] = useState<{            // ✅ para ipakita rescue fee after submit
    rescue_fee: number;
    service_fee: number;
  } | null>(null);

  useEffect(() => {
    if (!user?.user_id) return;

    const socket = initSocket();

    const handleConnect = () => {
      setIsSocketReady(true);
      socket.emit("user_register", {
        userId: user.user_id,
        role: "mechanic",
      });
      console.log("📋 Mechanic registered:", user.user_id);
    };

    const handleDisconnect = () => {
      setIsSocketReady(false);
      console.log("❌ Mechanic socket disconnected");
    };

    if (socket.connected) {
      handleConnect();
    } else {
      socket.on("connect", handleConnect);
    }

    socket.on("disconnect", handleDisconnect);

    socket.on("new_customer_request", (data) => {
      console.log("🆕 New customer request:", data);
      setCustomerRequests((prev) => {
        if (prev.some((req) => req.customerId === data.customerId)) return prev;
        return [...prev, data];
      });
    });

    socket.on("customer_location_update", (data) => {
      console.log("📍 Customer location update:", data);
      if (activeCustomer && activeCustomer.customerId === data.customerId) {
        setCustomerLocation({ latitude: data.lat, longitude: data.lng });
      }
    });

    socket.on("customer_cancelled", (data) => {
      console.log("❌ Customer cancelled:", data);
      if (activeCustomer?.customerId === data.customerId) {
        setActiveCustomer(null);
        setCustomerLocation(null);
        setIsOnTheWay(false);
        setIsArrived(false);  // ✅ reset
      }
      setCustomerRequests((prev) =>
        prev.filter((req) => req.customerId !== data.customerId)
      );
    });

    // ✅ Listen for job_completed — para makita ng mechanic ang rescue fee
    socket.on("job_completed", (data) => {
      console.log("✅ Job completed data:", data);
      console.log("✅ Job completed FULL DATA:", JSON.stringify(data));
      setCompletedFees({
        rescue_fee: data.rescueFee ?? 0,
        service_fee: data.serviceFee ?? 0,
      });
    });

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("new_customer_request");
      socket.off("customer_location_update");
      socket.off("customer_cancelled");
      socket.off("job_completed");  // ✅
    };
  }, [user?.user_id, activeCustomer]);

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
    setIsArrived(false);  // ✅ reset when new job accepted
    setCustomerRequests((prev) =>
      prev.filter((req) => req.customerId !== customer.customerId)
    );

    console.log("✅ Accepted job for customer:", customer.customerId);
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
      customerId: activeCustomer?.customerId,
      mechanicId: user?.user_id,
      trackingId: activeCustomer?.tracking_id,
      paymentMethod: paymentData.paymentMethod,
      paymentStatus: paymentData.paymentStatus,
      serviceFee: paymentData.serviceFee,
      mechanicLat: paymentData.mechanicLat,
      mechanicLng: paymentData.mechanicLng,
      mechanicName: user?.userName,
      completedAt: new Date().toISOString(),
    });

    setActiveCustomer(null);
    setCustomerLocation(null);
    setIsOnTheWay(false);
    setIsArrived(false);  // ✅ reset

    console.log("✅ Finished job");
  };

  // ✅ updateStatusArrived — set isArrived to true
  const updateStatusArrived = () => {
    if (!isSocketReady || !activeCustomer) throw new Error("Socket not ready or no active customer");
    const socket = getSocket();
    socket.emit("update_status", {
      customerId: activeCustomer.customerId,
      mechanicId: user?.user_id,
      status: "arrived",
    });
    setIsArrived(true);  // ✅ ipakita na ang Finish Job button
    console.log("📡 Sent update_status: arrived");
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
    isArrived,        // ✅
    completedFees,    // ✅
    acceptRequest,
    finishJob,
    sendLocation,
    updateStatusArrived,
  };
};