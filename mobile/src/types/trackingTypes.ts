export interface MechanicInfo {
  mechanicName: string;
  shopName: string;
  phone: string;
  mechanicId?: string | number;
  [key: string]: any;
}

export interface ActiveCustomerInfo {
  customerId: string | number;
  lat: number;
  lng: number;
  problem?: string;
  problemType?: string | null;
  vehicleType?: string | null;
  vehicleUnit?: string | null;
  problemImageUrl?: string | null;
  customerName?: string | null;
  tracking_id?: number | null;
  [key: string]: any;
}

export interface LocationCoords {
  latitude: number;
  longitude: number;
}


export interface RescueStore {
  // ── Customer state ──
  isWaitingForMechanic: boolean;
  assignedMechanic: MechanicInfo | null;
  isArrived: boolean;
  mechanicLocation: LocationCoords | null;
  trackingId: number | null;

  // ── Mechanic state ──
  activeCustomer: ActiveCustomerInfo | null;
  isOnTheWay: boolean;
  isMechanicArrived: boolean;
  customerLocation: LocationCoords | null;
  completedFees: { rescue_fee: number; service_fee: number } | null;

  // ── Customer actions ──
  setIsWaitingForMechanic: (val: boolean) => void;
  setAssignedMechanic: (mechanic: MechanicInfo | null) => void;
  setIsArrived: (val: boolean) => void;
  setMechanicLocation: (loc: LocationCoords | null) => void;
  setTrackingId: (trackingId: number | null) => void;
  resetCustomerRescue: () => void;

  // ── Mechanic actions ──
  setActiveCustomer: (customer: ActiveCustomerInfo | null) => void;
  setIsOnTheWay: (val: boolean) => void;
  setIsMechanicArrived: (val: boolean) => void;
  setCustomerLocation: (loc: LocationCoords | null) => void;
  setCompletedFees: (fees: { rescue_fee: number; service_fee: number } | null) => void;
  resetMechanicRescue: () => void;
}