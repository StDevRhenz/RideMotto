import { useState, useEffect } from "react";
import { initSocket, getSocket } from "../../../../api/socketClient";
import { useAuthStore } from "../../../../store/useAuthStore";
import { requestAssistanceService } from "../../../../services/trackingService";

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
  const [isArrived, setIsArrived] = useState(false); // ✅ mechanic arrived na

  useEffect(() => {
    if (!user?.user_id) return;

    const socket = initSocket();

    const handleConnect = () => {
      setIsSocketReady(true);
      socket.emit("user_register", { userId: user.user_id, role: "customer" });
      console.log("📋 Customer registered:", user.user_id);
    };

    const handleDisconnect = () => {
      setIsSocketReady(false);
      console.log("❌ Customer socket disconnected");
    };

    if (socket.connected) {
      handleConnect();
    } else {
      socket.on("connect", handleConnect);
    }

    socket.on("disconnect", handleDisconnect);

    // ✅ Listen for arrived status
    socket.on("tracking_status_update", (data) => {
      console.log("📡 tracking_status_update:", data);
      if (data.status === "arrived") {
        setIsArrived(true);
      }
      if (onStatusUpdate) onStatusUpdate(data);
    });

    socket.on("mechanic_accepted", (data) => {
      console.log("✅ mechanic_accepted data:", JSON.stringify(data));
      setAssignedMechanic(data);
      setIsWaitingForMechanic(false);
      setIsArrived(false); // ✅ reset kapag new job
    });

    socket.on("mechanic_location_update", (data) => {
      console.log("📍 Mechanic location:", data);
      setMechanicLocation({ latitude: data.lat, longitude: data.lng });
    });

    socket.on("job_completed", (data) => {
      console.log("✅ Job completed:", data);
      if (String(data.customerId) === String(user.user_id)) {
        setCompletionData({
          paymentMethod: data.paymentMethod,
          paymentStatus: data.paymentStatus,
          rescueFee: data.rescueFee,
          serviceFee: data.serviceFee, 
          mechanicName: data.mechanicName,
          trackingId: data.trackingId,
        });
        setIsWaitingForMechanic(false);
        setAssignedMechanic(null);
        setMechanicLocation(null);
        setIsArrived(false); // ✅ reset
      }
    });

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("tracking_status_update");
      socket.off("mechanic_accepted");
      socket.off("mechanic_location_update");
      socket.off("job_completed");
    };
  }, [user?.user_id, onStatusUpdate]);

  const requestAssistance = async (
    lat: number,
    lng: number,
    problem?: string,
    details?: {
      vehicleType: string;
      vehicleUnit: string;
      problemType: string;
      problemImage: string | null;
    }
  ) => {
    if (!isSocketReady) throw new Error("Socket not ready");

    const result = await requestAssistanceService({
      customer_id: Number(user?.user_id),
      customer_lat: lat,
      customer_long: lng,
      problem_description: problem || "Need roadside assistance",
      problem_type: details?.problemType || null,
      vehicle_type: details?.vehicleType || null,
      vehicle_unit: details?.vehicleUnit || null,
    }, details?.problemImage || null);

    console.log("✅ REST API result:", result);

    const socket = getSocket();
    socket.emit("customer_request", {
      customer_id: user?.user_id,
      customer_lat: lat,
      customer_long: lng,
      problem_description: problem || "Need roadside assistance",
      problem_type: details?.problemType || null,
      vehicle_type: details?.vehicleType || null,
      vehicle_unit: details?.vehicleUnit || null,
      problem_image_url: result?.tracking?.problem_image_url || null,  // ✅
      customer_name: user?.userName || null,                           // ✅
      tracking_id: result?.tracking?.tracking_id,
    });

    setIsWaitingForMechanic(true);
    setIsArrived(false);
  };

  const cancelRequest = () => {
    if (!isSocketReady) throw new Error("Socket not ready");
    const socket = getSocket();
    socket.emit("cancel_request", { customer_id: user?.user_id });
    setIsWaitingForMechanic(false);
    setAssignedMechanic(null);
    setMechanicLocation(null);
    setIsArrived(false); // ✅ reset
    console.log("❌ Request cancelled");
  };

  const sendLocation = (lat: number, lng: number) => {
    if (!isSocketReady) return;
    const socket = getSocket();
    socket.emit("send_location", { customerId: user?.user_id, lat, lng, role: "customer" });
  };

  return {
    isSocketReady,
    isWaitingForMechanic,
    assignedMechanic,
    mechanicLocation,
    completionData,
    isArrived,  // ✅
    requestAssistance,
    cancelRequest,
    sendLocation,
  };
};