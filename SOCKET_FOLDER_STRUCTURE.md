# 📁 Socket.IO Feature Folder Structure
## Eksaktong folder structure na susundin

---

## 🎯 **LOCATION: `server/src/features/socket/`**

Ito ang buong folder structure na dapat mong i-create:

```
server/src/
├── features/
│   ├── auth/                    (existing)
│   ├── appointments/            (existing)
│   ├── products/                (existing)
│   ├── services/                (existing)
│   ├── tracking/                (existing)
│   └── socket/                  ⬅️ BAGO - Create this folder
│       ├── socket.interface.ts           # TypeScript interfaces
│       ├── controllers/                 # Socket event controllers
│       │   ├── connection.controller.ts
│       │   ├── customerRequest.controller.ts
│       │   ├── mechanicAccept.controller.ts
│       │   ├── locationUpdate.controller.ts
│       │   ├── cancelRequest.controller.ts
│       │   └── jobCompletion.controller.ts
│       ├── services/                     # Business logic
│       │   ├── connection.service.ts
│       │   ├── customerRequest.service.ts
│       │   ├── mechanicAccept.service.ts
│       │   ├── locationUpdate.service.ts
│       │   ├── cancelRequest.service.ts
│       │   └── jobCompletion.service.ts
│       ├── repository/                   # Database operations
│       │   ├── socketSession.repository.ts
│       │   └── socketEvent.repository.ts
│       ├── middleware/                  # Socket middleware
│       │   ├── socketAuth.middleware.ts
│       │   └── socketValidation.middleware.ts
│       ├── handlers/                    # Socket event handlers (wrappers)
│       │   ├── connection.handler.ts
│       │   ├── customer.handler.ts
│       │   └── mechanic.handler.ts
│       └── utils/                       # Utilities (optional)
│           └── socketHelpers.ts
│
├── config/
│   └── socketConfig.ts                  # ⚠️ REFACTOR THIS - Keep only initialization
│
└── routes/
    └── index.ts                         # ⚠️ Optional: Add socket routes if needed
```

---

## 📝 **DETAILED EXPLANATION**

### **1. `socket.interface.ts`**
**Location:** `server/src/features/socket/socket.interface.ts`

**Purpose:** Lahat ng TypeScript interfaces para sa socket events

**Contains:**
- `SocketUser` interface
- `CustomerRequestData` interface
- `MechanicAcceptData` interface
- `LocationUpdateData` interface
- etc.

---

### **2. `controllers/` Folder**
**Location:** `server/src/features/socket/controllers/`

**Purpose:** Thin controllers na nag-call lang ng services (same pattern sa auth, appointments, etc.)

**Files:**
- `connection.controller.ts` - Handle user registration/disconnection
- `customerRequest.controller.ts` - Handle customer_request event
- `mechanicAccept.controller.ts` - Handle accept_job event
- `locationUpdate.controller.ts` - Handle send_location event
- `cancelRequest.controller.ts` - Handle cancel_request event
- `jobCompletion.controller.ts` - Handle finish_job event

**Pattern (same sa ibang features):**
```typescript
// Example: customerRequest.controller.ts
import { Socket } from "socket.io";
import { customerRequestService } from "../services/customerRequest.service";

export const handleCustomerRequest = async (
  socket: Socket,
  data: CustomerRequestData
) => {
  const result = await customerRequestService.processRequest(data);
  // Emit response
};
```

---

### **3. `services/` Folder**
**Location:** `server/src/features/socket/services/`

**Purpose:** Business logic (same pattern sa auth/services, appointments/services, etc.)

**Files:**
- `connection.service.ts` - Register/unregister users
- `customerRequest.service.ts` - Process customer requests, find mechanics
- `mechanicAccept.service.ts` - Process job acceptance, get mechanic info from DB
- `locationUpdate.service.ts` - Handle location updates
- `cancelRequest.service.ts` - Handle cancellations
- `jobCompletion.service.ts` - Handle job completion

**Pattern (same sa ibang features):**
```typescript
// Example: customerRequest.service.ts
import { requestAssistanceToDb } from "../../tracking/repository/appointment.repository";
import { getActiveMechanics } from "../repository/socketSession.repository";

export const customerRequestService = {
  async processRequest(data: CustomerRequestData) {
    // 1. Validate
    // 2. Save to DB
    // 3. Find mechanics
    // 4. Return result
  }
};
```

---

### **4. `repository/` Folder**
**Location:** `server/src/features/socket/repository/`

**Purpose:** Database operations (same pattern sa auth/repository, etc.)

**Files:**
- `socketSession.repository.ts` - CRUD operations for socket_sessions table
- `socketEvent.repository.ts` - Log socket events (optional, for debugging)

**Pattern (same sa ibang features):**
```typescript
// Example: socketSession.repository.ts
import { pool } from "../../../config/db";

export async function saveSocketSession(session: SocketUser) {
  const query = `INSERT INTO socket_sessions ...`;
  // Database operations
}

export async function getActiveMechanics() {
  const query = `SELECT * FROM socket_sessions WHERE role = 'mechanic'`;
  // Database operations
}
```

---

### **5. `middleware/` Folder**
**Location:** `server/src/features/socket/middleware/`

**Purpose:** Socket middleware (similar sa auth/middleware)

**Files:**
- `socketAuth.middleware.ts` - Authenticate socket connections using JWT
- `socketValidation.middleware.ts` - Validate socket event data

---

### **6. `handlers/` Folder**
**Location:** `server/src/features/socket/handlers/`

**Purpose:** Socket event handlers na nag-call ng controllers (wrappers)

**Files:**
- `connection.handler.ts` - Handle connection/disconnection events
- `customer.handler.ts` - Handle all customer-related socket events
- `mechanic.handler.ts` - Handle all mechanic-related socket events

**Pattern:**
```typescript
// Example: customer.handler.ts
import { handleCustomerRequest } from "../controllers/customerRequest.controller";
import { handleLocationUpdate } from "../controllers/locationUpdate.controller";

export function registerCustomerHandlers(socket: Socket, io: SocketIOServer) {
  socket.on("customer_request", (data) => {
    handleCustomerRequest(socket, data, io);
  });
  
  socket.on("send_location", (data) => {
    if (data.role === "customer") {
      handleLocationUpdate(socket, data, io);
    }
  });
}
```

---

## 🔄 **HOW IT CONNECTS**

### **Flow:**
```
socketConfig.ts (initialization)
    ↓
handlers/ (register socket events)
    ↓
controllers/ (thin controllers)
    ↓
services/ (business logic)
    ↓
repository/ (database operations)
```

### **Example Flow:**
1. **socketConfig.ts** - Initialize socket, apply middleware
2. **handlers/customer.handler.ts** - Register `customer_request` event
3. **controllers/customerRequest.controller.ts** - Receive event, call service
4. **services/customerRequest.service.ts** - Process business logic
5. **repository/socketSession.repository.ts** - Save to database
6. **Back to controller** - Emit response via socket

---

## ⚠️ **IMPORTANT NOTES**

1. **`socketConfig.ts`** - Keep it sa `config/` folder pero refactor para minimal lang (initialization only)
2. **No `routes/` folder** - Socket.IO doesn't use HTTP routes, pero pwede mo i-keep empty or delete
3. **Follow naming convention** - Same pattern sa ibang features (kebab-case for files)
4. **Import pattern** - Use relative imports like other features

---

## 🚀 **QUICK START**

### **Step 1: Create folders**
```bash
cd server/src/features
mkdir socket
cd socket
mkdir controllers services repository middleware handlers utils
```

### **Step 2: Create interface file**
```bash
touch socket.interface.ts
```

### **Step 3: Start with one handler**
- Create `handlers/connection.handler.ts` first
- Then `controllers/connection.controller.ts`
- Then `services/connection.service.ts`
- Then `repository/socketSession.repository.ts`

### **Step 4: Refactor `socketConfig.ts`**
- Move business logic to services
- Keep only initialization code

---

## 📊 **COMPARISON WITH EXISTING FEATURES**

| Feature | Routes | Controllers | Services | Repository | Middleware |
|---------|--------|-------------|----------|------------|------------|
| **auth** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **appointments** | ✅ | ✅ | ✅ | ✅ | ❌ |
| **products** | ✅ | ✅ | ✅ | ✅ | ❌ |
| **tracking** | ✅ | ✅ | ✅ | ✅ | ❌ |
| **socket** | ❌* | ✅ | ✅ | ✅ | ✅ |

*Socket doesn't need HTTP routes, pero may handlers folder instead

---

**End of Folder Structure Guide**

