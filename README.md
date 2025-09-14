# Ableton Song Time Server

A Node.js server that monitors Ableton Live song time and provides real-time updates via WebSocket.

## Features

- ✅ Automatic connection to Ableton Live
- ✅ Current time monitoring in SMPTE format (HH:MM:SS.FFF)
- ✅ Beat time monitoring (beats)
- ✅ WebSocket server on port 10000
- ✅ Updates every second
- ✅ Broadcast updates to all connected clients
- ✅ Error handling and disconnections
- ✅ Graceful server shutdown

## Installation

1. Install dependencies:
```bash
npm install
```

## Usage

1. Make sure Ableton Live is open with a Live Set loaded
2. Start the server:
```bash
npm start
```

The server will:
- Automatically connect to Ableton Live
- Start the WebSocket server on port 10000
- Begin monitoring song time
- Send updates every second to connected clients

## WebSocket Message Format

Clients will receive JSON messages in the following format:

```json
{
  "currentTime": "01:23:45.123",
  "smpteTime": {
    "hours": 1,
    "minutes": 23,
    "seconds": 45,
    "frames": 123
  },
  "currentSongTime": 123.456,
  "beats": 123.456
}
```

**Message fields:**
- `currentTime`: Formatted time in HH:MM:SS.FFF format
- `smpteTime`: Object with hours, minutes, seconds and frames separated
- `currentSongTime`: Time in beats (decimal number)
- `beats`: Alias for currentSongTime

## Example WebSocket Client

```javascript
const ws = new WebSocket('ws://localhost:10000');

ws.on('message', (data) => {
  const message = JSON.parse(data);
  console.log('Formatted time:', message.currentTime);
  console.log('Beats:', message.beats);
  console.log('SMPTE details:', message.smpteTime);
});
```

## Requirements

- Node.js (version 14 or higher)
- Ableton Live (with Live Set open)
- `ableton-js` library (version 2.9.1 or higher)
- `ws` library for WebSocket

## Notes

- The server uses ES modules ("type": "module" in package.json)
- Updates are sent every second (1000ms)
- The server connects to Ableton Live on the default port 64803
- The WebSocket server is available on port 10000
