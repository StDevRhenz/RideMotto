import { useState, useEffect } from "react";
import { initSocket, getSocket } from "../../../api/socketClient";
import { useAuthStore } from "../../../store/useAuthStore";

/**
 * Custom hook for mechanic socket operations
 * Handles connection, registration, and mechanic-specific events
 */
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

  // Initialize socket and register user
  useEffect(() => {
    if (!user?.user_id) return;

    const socket = initSocket();

    // Handle connection
    const handleConnect = () => {
      setIsSocketReady(true);
      
      // Register as mechanic
      socket.emit("user_register", {
        userId: user.user_id,
        role: "mechanic",
      });
      console.log("📋 Mechanic registered:", user.user_id);
    };

    // Handle disconnect
    const handleDisconnect = () => {
      setIsSocketReady(false);
      console.log("❌ Mechanic socket disconnected");
    };

    // If already connected, register immediately
    if (socket.connected) {
      handleConnect();
    } else {
      socket.on("connect", handleConnect);
    }

    socket.on("disconnect", handleDisconnect);

    // Listen for new customer requests
    socket.on("new_customer_request", (data) => {
      console.log("🆕 New customer request:", data);
      setCustomerRequests((prev) => {
        // Prevent duplicates
        if (prev.some((req) => req.customerId === data.customerId)) {
          return prev;
        }
        return [...prev, data];
      });
    });

    // Listen for customer location updates
    socket.on("customer_location_update", (data) => {
      console.log("📍 Customer location update:", data);
      
      // Update location if this is the active customer
      if (activeCustomer && activeCustomer.customerId === data.customerId) {
        setCustomerLocation({
          latitude: data.lat,
          longitude: data.lng,
        });
      }
    });

    // Listen for customer cancellation
    socket.on("customer_cancelled", (data) => {
      console.log("❌ Customer cancelled:", data);
      
      // If active customer cancelled, reset
      if (activeCustomer?.customerId === data.customerId) {
        setActiveCustomer(null);
        setCustomerLocation(null);
        setIsOnTheWay(false);
      }

      // Remove from requests list
      setCustomerRequests((prev) =>
        prev.filter((req) => req.customerId !== data.customerId)
      );
    });

    // Cleanup on unmount
    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("new_customer_request");
      socket.off("customer_location_update");
      socket.off("customer_cancelled");
    };
  }, [user?.user_id, activeCustomer]);

  // Accept customer request
  const acceptRequest = (customer: any) => {
    if (!isSocketReady) {
      throw new Error("Socket not ready");
    }

    const socket = getSocket();
    socket.emit("accept_job", {
      customerId: customer.customerId,
      mechanicId: user?.user_id,
      mechanicName: user?.firstname || "Mechanic",
    });

    setActiveCustomer(customer);
    setCustomerLocation({
      latitude: customer.lat,
      longitude: customer.lng,
    });
    setIsOnTheWay(true);

    // Remove from requests list
    setCustomerRequests((prev) =>
      prev.filter((req) => req.customerId !== customer.customerId)
    );

    console.log("✅ Accepted job for customer:", customer.customerId);
  };


  // Finish job
  const finishJob = (paymentData: {
    paymentMethod: string;
    paymentStatus: string;
    rescueFee: string;
  }) => {
    if (!isSocketReady) {
      throw new Error("Socket not ready");
    }

    const socket = getSocket();

    socket.emit("finish_job", {
      customerId: activeCustomer?.customerId,
      mechanicId: user?.user_id,
      trackingId: activeCustomer?.trackingId,
      paymentMethod: paymentData.paymentMethod,
      paymentStatus: paymentData.paymentStatus,
      rescueFee: paymentData.rescueFee,
      mechanicName: user?.userName,
      completedAt: new Date().toISOString(),
    });

    // Reset state
    setActiveCustomer(null);
    setCustomerLocation(null);
    setIsOnTheWay(false);

    console.log("✅ Finished job");
  };

  // Manual update_status (arrived)
  const updateStatusArrived = () => {
    if (!isSocketReady || !activeCustomer) {
      throw new Error("Socket not ready or no active customer");
    }
    const socket = getSocket();
    socket.emit("update_status", {
      customerId: activeCustomer.customerId,
      mechanicId: user?.user_id,
      status: "arrived",
    });
    console.log("📡 Sent update_status: arrived");
  };

  // Send location update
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
    acceptRequest,
    finishJob,
    sendLocation,
    updateStatusArrived,
  };
};

