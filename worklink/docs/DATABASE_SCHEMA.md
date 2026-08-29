## Database Schema (MongoDB)

### users
- _id: ObjectId
- email: string (unique)
- passwordHash: string
- role: 'user' | 'provider' | 'admin'
- name: string
- phone?: string
- kycStatus: 'pending' | 'verified' | 'rejected'
- location?: { type: 'Point', coordinates: [lng, lat] } (2dsphere)
- createdAt, updatedAt

### jobs
- _id: ObjectId
- userId: ObjectId (users)
- title: string
- description: string
- category: string (enum: plumbing, grass_cutting, flooring, etc.)
- photos: string[] (URLs)
- location?: { type: 'Point', coordinates: [lng, lat] }
- status: 'open' | 'awarded' | 'in_progress' | 'completed' | 'cancelled'
- awardedBidId?: ObjectId (bids)
- createdAt, updatedAt

### bids
- _id: ObjectId
- jobId: ObjectId (jobs)
- providerId: ObjectId (users)
- price: number
- message?: string
- status: 'active' | 'accepted' | 'rejected' | 'withdrawn'
- createdAt, updatedAt

### transactions
- _id: ObjectId
- jobId: ObjectId (jobs)
- userId: ObjectId (users)
- providerId: ObjectId (users)
- amount: number (cents)
- fee: number (cents) – 10%
- provider: 'stripe' | 'paypal'
- providerRef: string
- status: 'authorized' | 'captured' | 'refunded' | 'failed'
- createdAt, updatedAt

### reviews
- _id: ObjectId
- jobId: ObjectId (jobs)
- fromUserId: ObjectId (users)
- toUserId: ObjectId (users)
- rating: number (1-5)
- comment?: string
- createdAt
