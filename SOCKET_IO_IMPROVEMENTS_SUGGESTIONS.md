# Socket.IO Architecture Improvement Suggestions
## For RideMotto Project - Following Feature-Based Layered Architecture

---

## 📋 **CURRENT ISSUES IDENTIFIED**

### Backend Issues:
1. ❌ **Monolithic Socket Config** - All socket logic in one file (`socketConfig.ts`)
2. ❌ **No Feature-Based Structure** - Socket.IO not following your routes → controllers → services → repository pattern
3. ❌ **In-Memory Storage** - `activeUsers` and `customerRequests` stored in memory (lost on server restart)
4. ❌ **No Database Persistence** - Socket events not saved to database
5. ❌ **Hardcoded Values** - Shop name and phone hardcoded in `accept_job` handler
6. ❌ **No Authentication Middleware** - Socket connections not authenticated
7. ❌ **No Validation** - Socket event data not validated
8. ❌ **No Error Handling** - Missing try-catch blocks and error responses
9. ❌ **No TypeScript Interfaces** - Missing type definitions for socket events
10. ❌ **No Service Layer** - Business logic mixed with socket handlers

### Mobile Issues:
1. ❌ **Socket Logic in Components** - Socket event handlers scattered in React components
2. ❌ **No Custom Hooks** - Socket logic not reusable
3. ❌ **No Error Handling** - Missing error boundaries and retry logic
4. ❌ **No Type Safety** - Missing TypeScript interfaces for socket events
5. ❌ **Memory Leaks Risk** - Event listeners not properly cleaned up
6. ❌ **No State Management** - Socket state not centralized

---

## 🏗️ **RECOMMENDED ARCHITECTURE**

### **Backend Structure (Feature-Based)**

```
server/src/
├── features/
│   └── socket/
│       ├── socket.interface.ts          # TypeScript interfaces
│       ├── routes/
│       │   └── socket.route.ts           # Socket namespace routes (optional)
│       ├── controllers/
│       │   ├── socketConnection.controller.ts
│       │   ├── customerRequest.controller.ts
│       │   ├── mechanicAccept.controller.ts
│       │   ├── locationUpdate.controller.ts
│       │   └── jobCompletion.controller.ts
│       ├── services/
│       │   ├── socketConnection.service.ts
│       │   ├── customerRequest.service.ts
│       │   ├── mechanicAccept.service.ts
│       │   ├── locationUpdate.service.ts
│       │   └── jobCompletion.service.ts
│       ├── repository/
│       │   ├── socketSession.repository.ts    # Store active sessions
│       │   └── socketEvent.repository.ts      # Log socket events
│       ├── middleware/
│       │   ├── socketAuth.middleware.ts       # Authenticate socket connections
│       │   └── socketValidation.middleware.ts # Validate socket events
│       └── handlers/
│           ├── connection.handler.ts         # Handle connections/disconnections
│           ├── customer.handler.ts           # Customer-specific handlers
│           └── mechanic.handler.ts           # Mechanic-specific handlers
├── config/
│   └── socketConfig.ts                       # Only initialization & setup
```

---

## 📝 **DETAILED SUGGESTIONS**

### **1. BACKEND: Create Socket Feature Module**

#### **A. Socket Interfaces** (`socket.interface.ts`)
```typescript
// Define all socket event types
export interface SocketUser {
  userId: string;
  role: "customer" | "mechanic";
  socketId: string;
  lat?: number;
  lng?: number;
  connectedAt: Date;
}

export interface CustomerRequestData {
  customer_id: number;
  customer_lat: number;
  customer_long: number;
  problem_description: string;
}

export interface MechanicAcceptData {
  customerId: string;
  mechanicId: string;
  mechanicName: string;
}

export interface LocationUpdateData {
  customerId?: string;
  mechanicId?: string;
  lat: number;
  lng: number;
  role: "customer" | "mechanic";
}

export interface SocketResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}
```

#### **B. Repository Layer** (`socketSession.repository.ts`)
```typescript
// Store active sessions in database instead of memory
export async function saveSocketSession(session: SocketUser) {
  // INSERT INTO socket_sessions (user_id, socket_id, role, connected_at)
  // This persists across server restarts
}

export async function removeSocketSession(socketId: string) {
  // DELETE FROM socket_sessions WHERE socket_id = $1
}

export async function getActiveMechanics() {
  // SELECT * FROM socket_sessions WHERE role = 'mechanic'
}

export async function getCustomerSession(customerId: string) {
  // SELECT * FROM socket_sessions WHERE user_id = $1 AND role = 'customer'
}
```

#### **C. Service Layer** (`customerRequest.service.ts`)
```typescript
// Business logic separated from socket handlers
export async function processCustomerRequest(data: CustomerRequestData) {
  // 1. Validate data
  // 2. Save to database (tracking table)
  // 3. Find nearby mechanics from database
  // 4. Calculate distances
  // 5. Return formatted response
}

export async function getMechanicInfo(mechanicId: string) {
  // SELECT shop_name, phone FROM mechanics_users WHERE user_id = $1
  // No more hardcoded values!
}
```

#### **D. Controller Layer** (`customerRequest.controller.ts`)
```typescript
// Thin controllers that call services
export async function handleCustomerRequest(
  socket: Socket,
  data: CustomerRequestData
) {
  try {
    const result = await customerRequestService.processCustomerRequest(data);
    
    if (result.success) {
      // Emit to mechanics
      io.to('mechanics').emit("new_customer_request", result.data);
    } else {
      socket.emit("error", { message: result.message });
    }
  } catch (error) {
    socket.emit("error", { message: "Internal server error" });
  }
}
```

#### **E. Middleware** (`socketAuth.middleware.ts`)
```typescript
// Authenticate socket connections using JWT
export function socketAuthMiddleware(socket: Socket, next: Function) {
  const token = socket.handshake.auth.token;
  
  if (!token) {
    return next(new Error("Authentication required"));
  }
  
  try {
    const decoded = verifyJWT(token);
    socket.data.user = decoded; // Attach user to socket
    next();
  } catch (error) {
    next(new Error("Invalid token"));
  }
}
```

#### **F. Refactored Socket Config** (`socketConfig.ts`)
```typescript
// Only initialization, no business logic
export const initializeSocket = (httpServer: HttpServer): SocketIOServer => {
  io = new SocketIOServer(httpServer, {
    cors: { origin: "*", methods: ["GET", "POST"] },
  });

  // Apply middleware
  io.use(socketAuthMiddleware);

  // Register handlers (delegated to handler files)
  io.on("connection", (socket) => {
    connectionHandler(socket, io);
    customerHandler(socket, io);
    mechanicHandler(socket, io);
  });

  return io;
};
```

---

### **2. MOBILE: Create Socket Service Layer**

#### **A. Socket Service** (`socketService.ts`)
```typescript
// Centralized socket service
export class SocketService {
  private socket: Socket | null = null;
  
  connect(token: string): Promise<Socket> {
    return new Promise((resolve, reject) => {
      this.socket = io(SOCKET_URL, {
        transports: ["websocket"],
        auth: { token }, // Send JWT token
        reconnection: true,
      });
      
      this.socket.on("connect", () => resolve(this.socket!));
      this.socket.on("connect_error", reject);
    });
  }
  
  emit(event: string, data: any) {
    if (!this.socket?.connected) {
      throw new Error("Socket not connected");
    }
    this.socket.emit(event, data);
  }
  
  on(event: string, callback: Function) {
    this.socket?.on(event, callback);
  }
  
  off(event: string, callback?: Function) {
    this.socket?.off(event, callback);
  }
  
  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
  }
}

export const socketService = new SocketService();
```

#### **B. Custom Hooks** (`useSocket.ts`)
```typescript
// Reusable socket hook
export function useSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { token } = useAuthStore();
  
  useEffect(() => {
    if (!token) return;
    
    socketService.connect(token)
      .then(() => setIsConnected(true))
      .catch((err) => setError(err.message));
    
    return () => {
      socketService.disconnect();
    };
  }, [token]);
  
  return { isConnected, error, socketService };
}
```

#### **C. Socket Event Hooks** (`useCustomerSocket.ts`, `useMechanicSocket.ts`)
```typescript
// Feature-specific hooks
export function useCustomerSocket() {
  const { socketService, isConnected } = useSocket();
  const [mechanicAccepted, setMechanicAccepted] = useState(null);
  
  useEffect(() => {
    if (!isConnected) return;
    
    socketService.on("mechanic_accepted", (data) => {
      setMechanicAccepted(data);
    });
    
    return () => {
      socketService.off("mechanic_accepted");
    };
  }, [isConnected]);
  
  const requestAssistance = useCallback((data) => {
    socketService.emit("customer_request", data);
  }, [socketService]);
  
  return { requestAssistance, mechanicAccepted };
}
```

---

## 🔧 **IMPLEMENTATION PRIORITIES**

### **Phase 1: Backend Refactoring (High Priority)**
1. ✅ Create `features/socket/` directory structure
2. ✅ Move socket handlers to separate handler files
3. ✅ Create service layer for business logic
4. ✅ Add authentication middleware
5. ✅ Add database persistence for sessions
6. ✅ Remove hardcoded values (fetch from DB)

### **Phase 2: Mobile Refactoring (High Priority)**
1. ✅ Create socket service class
2. ✅ Create custom hooks for socket operations
3. ✅ Move socket logic out of components
4. ✅ Add proper error handling
5. ✅ Add TypeScript interfaces

### **Phase 3: Database Schema (Medium Priority)**
1. ✅ Create `socket_sessions` table
2. ✅ Create `socket_events_log` table (for debugging)
3. ✅ Add indexes for performance

### **Phase 4: Advanced Features (Low Priority)**
1. ✅ Add socket event validation
2. ✅ Add rate limiting for socket events
3. ✅ Add reconnection strategies
4. ✅ Add monitoring/logging

---

## 📊 **DATABASE SCHEMA SUGGESTIONS**

```sql
-- Socket Sessions Table
CREATE TABLE IF NOT EXISTS socket_sessions (
  session_id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(user_id),
  socket_id VARCHAR(255) UNIQUE NOT NULL,
  role VARCHAR(20) NOT NULL,
  lat DECIMAL(10, 8),
  lng DECIMAL(11, 8),
  connected_at TIMESTAMP DEFAULT NOW(),
  last_activity TIMESTAMP DEFAULT NOW(),
  INDEX idx_user_id (user_id),
  INDEX idx_socket_id (socket_id),
  INDEX idx_role (role)
);

-- Socket Events Log (for debugging/monitoring)
CREATE TABLE IF NOT EXISTS socket_events_log (
  event_id SERIAL PRIMARY KEY,
  socket_id VARCHAR(255),
  user_id INT,
  event_name VARCHAR(100),
  event_data JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  INDEX idx_socket_id (socket_id),
  INDEX idx_created_at (created_at)
);
```

---

## 🎯 **BENEFITS OF THIS ARCHITECTURE**

1. **✅ Separation of Concerns** - Each layer has a single responsibility
2. **✅ Testability** - Easy to unit test services and repositories
3. **✅ Maintainability** - Changes isolated to specific layers
4. **✅ Scalability** - Can add Redis for session management later
5. **✅ Consistency** - Follows same pattern as your other features
6. **✅ Type Safety** - Full TypeScript support
7. **✅ Persistence** - Data survives server restarts
8. **✅ Security** - Authentication and validation at middleware level
9. **✅ Reusability** - Mobile hooks can be reused across components
10. **✅ Debugging** - Event logging helps track issues

---

## ⚠️ **IMPORTANT NOTES**

1. **Backward Compatibility** - Keep existing socket events working during migration
2. **Gradual Migration** - Refactor one handler at a time
3. **Testing** - Test each layer independently
4. **Documentation** - Document all socket events and their payloads
5. **Error Handling** - Always emit error events back to clients
6. **Rate Limiting** - Prevent socket event spam
7. **Memory Management** - Clean up disconnected sessions regularly

---

## 📚 **ADDITIONAL BEST PRACTICES**

### **Error Handling Pattern**
```typescript
// Always wrap socket handlers in try-catch
socket.on("event", async (data) => {
  try {
    await handler(data);
  } catch (error) {
    socket.emit("error", { 
      message: error.message,
      event: "event_name" 
    });
  }
});
```

### **Event Naming Convention**
- Use snake_case: `customer_request`, `mechanic_accepted`
- Be descriptive: `location_update` not `update`
- Group by feature: `customer_*`, `mechanic_*`

### **Validation Pattern**
```typescript
// Validate before processing
const schema = z.object({
  customer_id: z.number(),
  customer_lat: z.number().min(-90).max(90),
  customer_long: z.number().min(-180).max(180),
});

socket.on("customer_request", (data) => {
  const validated = schema.parse(data);
  // Process validated data
});
```

---

## 🚀 **MIGRATION STRATEGY**

1. **Week 1**: Create new socket feature structure (parallel to old code)
2. **Week 2**: Migrate one handler at a time (customer_request first)
3. **Week 3**: Migrate remaining handlers
4. **Week 4**: Remove old socketConfig.ts code
5. **Week 5**: Mobile refactoring (create hooks and services)
6. **Week 6**: Testing and bug fixes

---

**End of Suggestions Document**

