import { useState, useEffect } from "react";
import { initSocket, getSocket } from "../../../../api/socketClient";
import { useAuthStore } from "../../../../store/useAuthStore";

/**
 * Custom hook for customer socket operations
 * Handles connection, registration, and customer-specific events
 */
export const useCustomerSocket = (
  onStatusUpdate?: (data: any) => void,
  options?: { autoRegister?: boolean }
) => {
  const { autoRegister = true } = options || {};
  const user = useAuthStore((state) => state.user);
  const [isSocketReady, setIsSocketReady] = useState(false);
  const [isWaitingForMechanic, setIsWaitingForMechanic] = useState(false);
  const [assignedMechanic, setAssignedMechanic] = useState<any>(null);
  const [mechanicLocation, setMechanicLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [completionData, setCompletionData] = useState<any>(null);

  // Initialize socket and register user
  useEffect(() => {
    if (!user?.user_id) return;

    const socket = initSocket();

    // Handle connection
    const handleConnect = () => {
      setIsSocketReady(true);
      
      // Register as customer
      socket.emit("user_register", {
        userId: user.user_id,
        role: "customer",
      });
      console.log("📋 Customer registered:", user.user_id);
    };

    // Handle disconnect
    const handleDisconnect = () => {
      setIsSocketReady(false);
      console.log("❌ Customer socket disconnected");
    };

    // If already connected, register immediately
    if (socket.connected) {
      handleConnect();
    } else {
      socket.on("connect", handleConnect);
    }

    socket.on("disconnect", handleDisconnect);

    // Listen for tracking status updates (optional external handler)
    socket.on("tracking_status_update", (data) => {
      if (onStatusUpdate) onStatusUpdate(data);
    });

    // Listen for mechanic acceptance
    socket.on("mechanic_accepted", (data) => {
      console.log("✅ mechanic_accepted data:", JSON.stringify(data));
      setAssignedMechanic(data);         // existing
      setIsWaitingForMechanic(false);    // existing
    });

    // Listen for mechanic location updates
    socket.on("mechanic_location_update", (data) => {
      console.log("📍 Mechanic location:", data);
      setMechanicLocation({
        latitude: data.lat,
        longitude: data.lng,
      });
    });


    socket.on("job_completed", (data) => {
      console.log("✅ Job completed:", data);
      if (String(data.customerId) === String(user.user_id)) {
        console.log("Payment Method:", data.paymentMethod);
        setCompletionData({
          paymentMethod: data.paymentMethod,
          paymentStatus: data.paymentStatus,
          rescueFee: data.rescueFee,
          mechanicName: data.mechanicName,
          trackingId: data.trackingId,
        });

        // Reset state
        setIsWaitingForMechanic(false);
        setAssignedMechanic(null);
        setMechanicLocation(null);
      }
    });

    // Cleanup on unmount
    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("tracking_status_update");
      socket.off("mechanic_accepted");
      socket.off("mechanic_location_update");
      socket.off("job_completed");
    };
  }, [user?.user_id, onStatusUpdate]);

  // Request assistance
  const requestAssistance = (lat: number, lng: number, problem?: string) => {
    if (!isSocketReady) {
      throw new Error("Socket not ready");
    }

    const socket = getSocket();
    socket.emit("customer_request", {
      customer_id: user?.user_id,
      customer_lat: lat,
      customer_long: lng,
      problem_description: problem || "Need roadside assistance",
    });

    setIsWaitingForMechanic(true);
    console.log("📡 Request sent");
  };

  // Cancel request
  const cancelRequest = () => {
    if (!isSocketReady) {
      throw new Error("Socket not ready");
    }

    const socket = getSocket();
    socket.emit("cancel_request", {
      customer_id: user?.user_id,
    });

    setIsWaitingForMechanic(false);
    setAssignedMechanic(null);
    setMechanicLocation(null);
    console.log("❌ Request cancelled");
  };

  // Send location update
  const sendLocation = (lat: number, lng: number) => {
    if (!isSocketReady) return;

    const socket = getSocket();
    socket.emit("send_location", {
      customerId: user?.user_id,
      lat,
      lng,
      role: "customer",
    });
  };

  return {
    isSocketReady,
    isWaitingForMechanic,
    assignedMechanic,
    mechanicLocation,
    completionData,
    requestAssistance,
    cancelRequest,
    sendLocation,
    
  };
};

