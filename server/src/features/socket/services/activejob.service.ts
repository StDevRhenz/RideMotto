// ─── Active Jobs In-Memory Store ─────────────────────────────────────────────
// Tracks which mechanic is assigned to which customer
// Used for session restore on reconnect

export interface ActiveJob {
  customerId: string;
  mechanicId: string;
  trackingId: number | null;
  mechanicSocketId: string;
  customerSocketId: string;
  startedAt: Date;
}

const activeJobs = new Map<string, ActiveJob>(); // key: customerId

export const activeJobService = {
  // Called when mechanic accepts a job
  setJob(job: ActiveJob): void {
    activeJobs.set(job.customerId, job);
    console.log(`Active job set — mechanic: ${job.mechanicId}, customer: ${job.customerId}`);
  },

  // Get job by customerId
  getJobByCustomer(customerId: string): ActiveJob | undefined {
    return activeJobs.get(customerId);
  },

  // Get job by mechanicId
  getJobByMechanic(mechanicId: string): ActiveJob | undefined {
    return Array.from(activeJobs.values()).find(
      (job) => job.mechanicId === mechanicId
    );
  },

  // Get job by socketId (either mechanic or customer)
  getJobBySocketId(socketId: string): ActiveJob | undefined {
    return Array.from(activeJobs.values()).find(
      (job) =>
        job.mechanicSocketId === socketId || job.customerSocketId === socketId
    );
  },

  // Update socket IDs when user reconnects
  updateMechanicSocket(mechanicId: string, newSocketId: string): void {
    const job = this.getJobByMechanic(mechanicId);
    if (job) {
      job.mechanicSocketId = newSocketId;
      activeJobs.set(job.customerId, job);
      console.log(`Updated mechanic socket — mechanic: ${mechanicId}, newSocketId: ${newSocketId}`);
    }
  },

  updateCustomerSocket(customerId: string, newSocketId: string): void {
    const job = activeJobs.get(customerId);
    if (job) {
      job.customerSocketId = newSocketId;
      activeJobs.set(customerId, job);
      console.log(`Updated customer socket — customer: ${customerId}, newSocketId: ${newSocketId}`);
    }
  },

  // Remove job when completed or cancelled
  removeJob(customerId: string): void {
    activeJobs.delete(customerId);
    console.log(`Active job removed — customer: ${customerId}`);
  },

  getAllJobs(): ActiveJob[] {
    return Array.from(activeJobs.values());
  },
};