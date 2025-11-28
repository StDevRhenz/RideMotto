# 🔄 Socket.IO Complete Flow Diagram
## From Server Start to All Events

---

## 🚀 **STARTING POINT: server.ts**

```typescript
server.ts
    ↓
startServer() function
    ↓
1. connectDB() - Connect to database
2. createServer(app) - Create HTTP server
3. initializeSocket(httpServer) - Initialize Socket.IO
    ↓
socketConfig.ts
```

---

## 📡 **SOCKET INITIALIZATION: socketConfig.ts**

```typescript
socketConfig.ts
    ↓
initializeSocket(httpServer)
    ↓
1. Create Socket.IO server with CORS
2. io.on("connection", (socket) => { ... })
    ↓
When client connects:
    ↓
Register all handlers:
    - registerConnectionHandlers(socket)
    - registerCustomerHandlers(socket, io)
    - registerMechanicHandlers(socket, io)
```

---

## 🔌 **CONNECTION FLOW**

### **1. Client Connects**
```
Mobile App → socket.connect()
    ↓
Server receives: io.on("connection")
    ↓
console.log("✅ User connected: ${socket.id}")
    ↓
Register handlers (ready to receive events)
```

### **2. User Registers (user_register event)**
```
Mobile App emits: socket.emit("user_register", { userId, role })
    ↓
connection.handler.ts
    socket.on("user_register", ...)
    ↓
connection.controller.ts
    handleUserRegister(socket, data)
    ↓
connection.service.ts
    connectionService.registerUser(socketId, data)
    ↓
1. Create SocketUser object
2. Store in memory (activeUsers Map)
3. Save to database (socket_sessions table)
4. Log event (socket_events_log table)
    ↓
✅ User registered!
```

### **3. User Disconnects**
```
Client disconnects (closes app, loses connection, etc.)
    ↓
connection.handler.ts
    socket.on("disconnect", ...)
    ↓
connection.controller.ts
    handleUserDisconnect(socket)
    ↓
connection.service.ts
    connectionService.unregisterUser(socketId)
    ↓
1. Remove from memory (activeUsers Map)
2. Delete from database (socket_sessions table)
3. Log event (socket_events_log table)
    ↓
✅ User disconnected!
```

---

## 👤 **CUSTOMER EVENTS FLOW**

### **1. Customer Request (customer_request)**
```
Mobile App (Customer) emits:
socket.emit("customer_request", {
  customer_id: 123,
  customer_lat: 14.5995,
  customer_long: 120.9842,
  problem_description: "Need help"
})
    ↓
customer.handler.ts
    socket.on("customer_request", ...)
    ↓
customerRequest.controller.ts
    handleCustomerRequest(socket, io, data)
    ↓
customerRequest.service.ts
    customerRequestService.processRequest(socketId, data)
    ↓
1. Validate data
2. Save to database (tracking table)
3. Store in memory (customerRequests Map)
4. Log event (socket_events_log table)
    ↓
Back to controller:
    ↓
io.emit("new_customer_request", data)
    ↓
📡 Broadcasted to ALL mechanics!
```

### **2. Customer Location Update (send_location - customer)**
```
Mobile App (Customer) emits:
socket.emit("send_location", {
  customerId: 123,
  lat: 14.5995,
  lng: 120.9842,
  role: "customer"
})
    ↓
customer.handler.ts
    socket.on("send_location", ...)
    (checks if role === "customer")
    ↓
locationUpdate.controller.ts
    handleLocationUpdate(socket, io, data)
    ↓
locationUpdate.service.ts
    locationUpdateService.processLocationUpdate(socketId, data)
    ↓
1. Update user location in memory
2. Log event
    ↓
Back to controller:
    ↓
io.emit("customer_location_update", { customerId, lat, lng })
    ↓
📡 Broadcasted to ALL mechanics!
```

### **3. Customer Cancels Request (cancel_request)**
```
Mobile App (Customer) emits:
socket.emit("cancel_request", { customer_id: 123 })
    ↓
customer.handler.ts
    socket.on("cancel_request", ...)
    ↓
cancelRequest.controller.ts
    handleCancelRequest(socket, io, data)
    ↓
cancelRequest.service.ts
    cancelRequestService.processCancellation(socketId, data)
    ↓
1. Remove from memory (customerRequests Map)
2. Log event
    ↓
Back to controller:
    ↓
io.emit("customer_cancelled", { customerId })
    ↓
📡 Broadcasted to ALL mechanics!
```

---

## 🔧 **MECHANIC EVENTS FLOW**

### **1. Mechanic Accepts Job (accept_job)**
```
Mobile App (Mechanic) emits:
socket.emit("accept_job", {
  customerId: "123",
  mechanicId: 456,
  mechanicName: "Juan"
})
    ↓
mechanic.handler.ts
    socket.on("accept_job", ...)
    ↓
mechanicAccept.controller.ts
    handleMechanicAccept(socket, io, data)
    ↓
mechanicAccept.service.ts
    mechanicAcceptService.processAcceptance(socketId, data)
    ↓
1. Validate data
2. Get mechanic info from database (users table)
   - firstname, lastname, phone
   - shop_name (if exists)
3. Remove request from memory
4. Log event
    ↓
Back to controller:
    ↓
io.emit("mechanic_accepted", {
  customerId,
  mechanicId,
  mechanicName,
  shopName,  // From database!
  phone      // From database!
})
    ↓
📡 Broadcasted to ALL (customer will receive this!)
```

### **2. Mechanic Location Update (send_location - mechanic)**
```
Mobile App (Mechanic) emits:
socket.emit("send_location", {
  mechanicId: 456,
  lat: 14.6000,
  lng: 120.9850,
  role: "mechanic"
})
    ↓
mechanic.handler.ts
    socket.on("send_location", ...)
    (checks if role === "mechanic")
    ↓
locationUpdate.controller.ts
    handleLocationUpdate(socket, io, data)
    ↓
locationUpdate.service.ts
    locationUpdateService.processLocationUpdate(socketId, data)
    ↓
1. Update user location in memory
2. Log event
    ↓
Back to controller:
    ↓
io.emit("mechanic_location_update", { mechanicId, lat, lng })
    ↓
📡 Broadcasted to customer!
```

### **3. Mechanic Finishes Job (finish_job)**
```
Mobile App (Mechanic) emits:
socket.emit("finish_job", {
  customerId: "123",
  mechanicId: 456
})
    ↓
mechanic.handler.ts
    socket.on("finish_job", ...)
    ↓
jobCompletion.controller.ts
    handleJobCompletion(socket, io, data)
    ↓
jobCompletion.service.ts
    jobCompletionService.processCompletion(socketId, data)
    ↓
1. Validate data
2. Log event
    ↓
Back to controller:
    ↓
io.emit("job_completed", {
  customerId,
  mechanicId,
  message: "Mechanic has completed the job!"
})
    ↓
📡 Broadcasted to customer!
```

---

## 📊 **COMPLETE FLOW SUMMARY**

```
┌─────────────────────────────────────────────────────────┐
│                    SERVER START                          │
│  server.ts → connectDB() → createServer() → socket      │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│              SOCKET INITIALIZATION                      │
│  socketConfig.ts → io.on("connection")                  │
│  → Register all handlers                                │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│              CLIENT CONNECTS                             │
│  Mobile App → socket.connect()                          │
│  → Server: "✅ User connected"                          │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│              USER REGISTERS                              │
│  socket.emit("user_register")                           │
│  → handler → controller → service → repository          │
│  → Save to DB (socket_sessions)                         │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│              EVENTS (Customer/Mechanic)                  │
│                                                          │
│  CUSTOMER:                                               │
│  - customer_request → tracking table                    │
│  - send_location → update location                       │
│  - cancel_request → remove request                      │
│                                                          │
│  MECHANIC:                                               │
│  - accept_job → get from DB → emit to customer          │
│  - send_location → update location                       │
│  - finish_job → emit completion                         │
│                                                          │
│  All events: → Log to socket_events_log                 │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│              CLIENT DISCONNECTS                         │
│  socket.on("disconnect")                                │
│  → handler → controller → service → repository          │
│  → Delete from DB (socket_sessions)                     │
└─────────────────────────────────────────────────────────┘
```

---

## 🗄️ **DATABASE OPERATIONS**

### **socket_sessions table:**
- **INSERT** when user connects (user_register)
- **UPDATE** when location changes (send_location)
- **DELETE** when user disconnects

### **socket_events_log table:**
- **INSERT** for every socket event (for debugging/monitoring)

### **tracking table:**
- **INSERT** when customer requests assistance (customer_request)

### **users table:**
- **SELECT** when mechanic accepts job (to get mechanic info)

---

## 🎯 **KEY POINTS**

1. **All events flow through**: handler → controller → service → repository
2. **Database operations**: All in repository layer
3. **Business logic**: All in service layer
4. **Event broadcasting**: Done in controller layer (using `io.emit()`)
5. **Error handling**: Try-catch in all layers
6. **Logging**: All events logged to database

---

## ✅ **That's the complete flow!**

From server start → socket initialization → client connects → events → database → broadcasting → client disconnects.

Everything follows the pattern: **handler → controller → service → repository** 🎉

