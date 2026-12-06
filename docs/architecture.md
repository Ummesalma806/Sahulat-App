# Architecture

![diagram](architecture.svg)

```mermaid
flowchart LR
  FE[React + Vite<br/>Customer / Provider / Admin] -->|REST + JWT| API[Express API 5000<br/>protect + authorize + ownership]
  FE <-->|WebSocket JWT| IO[Socket.IO<br/>room user:id]
  API --> DB[(MongoDB)]
  API --> CL[Cloudinary<br/>provider documents]
  API -->|notifyUser / emitBookingUpdate| IO
```
