import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MechanicInfo, ActiveCustomerInfo, LocationCoords, RescueStore } from "../types/trackingTypes";
//Bilat
export const useRescueStore = create<RescueStore>()(
  persist(
    (set) => ({
      // ── Customer initial state ──
      isWaitingForMechanic: false,
      assignedMechanic: null,
      isArrived: false,
      mechanicLocation: null,
      trackingId: null,

      // ── Mechanic initial state ──
      activeCustomer: null,
      isOnTheWay: false,
      isMechanicArrived: false,
      customerLocation: null,
      completedFees: null,

      // ── Customer actions ──
      setIsWaitingForMechanic: (val) => set({ isWaitingForMechanic: val }),
      setAssignedMechanic: (mechanic) => set({ assignedMechanic: mechanic }),
      setIsArrived: (val) => set({ isArrived: val }),
      setMechanicLocation: (loc) => set({ mechanicLocation: loc }),
      setTrackingId: (trackingId) => set({ trackingId }),
      resetCustomerRescue: () =>
        set({
          isWaitingForMechanic: false,
          assignedMechanic: null,
          isArrived: false,
          mechanicLocation: null,
          trackingId: null,
        }),

      // ── Mechanic actions ──
      setActiveCustomer: (customer) => set({ activeCustomer: customer }),
      setIsOnTheWay: (val) => set({ isOnTheWay: val }),
      setIsMechanicArrived: (val) => set({ isMechanicArrived: val }),
      setCustomerLocation: (loc) => set({ customerLocation: loc }),
      setCompletedFees: (fees) => set({ completedFees: fees }),
      resetMechanicRescue: () =>
        set({
          activeCustomer: null,
          isOnTheWay: false,
          isMechanicArrived: false,
          customerLocation: null,
          completedFees: null,
        }),
    }),
    {
      name: "rescue-store", // AsyncStorage key
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        isWaitingForMechanic: state.isWaitingForMechanic,
        assignedMechanic: state.assignedMechanic,
        isArrived: state.isArrived,
        trackingId: state.trackingId,
        activeCustomer: state.activeCustomer,
        isOnTheWay: state.isOnTheWay,
        isMechanicArrived: state.isMechanicArrived,
        completedFees: state.completedFees,
        // — mabilis magbago, irecompute na lang kapag bumalik
      }),
    }
  )
);