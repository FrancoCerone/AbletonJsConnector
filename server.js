import { Ableton } from 'ableton-js';
import WebSocket, { WebSocketServer } from 'ws';

// Inizializza Ableton Live con la porta 64803
const ableton = new Ableton({
  logger: console
});


// Array per memorizzare i client WebSocket connessi
const clients = new Set();

// Funzione per inviare messaggi a tutti i client connessi
function broadcastToClients(message) {
  const messageStr = JSON.stringify(message);
  clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      console.log("log:" + messageStr)
      client.send(messageStr);
    }
  });
}

// Funzione per rimuovere client disconnessi
function removeClient(client) {
  clients.delete(client);
  console.log(`Client disconnesso. Client attivi: ${clients.size}`);
}

async function startServer() {
  const wss = new WebSocketServer({ port: 10000 });
  try {
    console.log('Avvio connessione con Ableton Live...');
    
    // Funzione per ottenere e inviare il tempo corrente
    async function sendCurrentTime() {
      try {
        const smpteTime = await ableton.song.getCurrentSmpteSongTime(0); // 0 = MsTime format
        const timeString = `${smpteTime.hours.toString().padStart(2, '0')}:${smpteTime.minutes.toString().padStart(2, '0')}:${smpteTime.seconds.toString().padStart(2, '0')}.${smpteTime.frames.toString().padStart(3, '0')}`;
        
        // Ottieni anche il tempo in battute
        const currentSongTime = await ableton.song.get('current_song_time');
        
        const message = JSON.stringify({ 
          currentTime: timeString, 
          smpteTime: smpteTime,
          currentSongTime: currentSongTime,
          beats: currentSongTime
        });

        
        wss.clients.forEach((client) => {
          if (client.readyState === 1) {

            client.send(message);
          }
        });
        
        
      } catch (error) {
        console.error('Errore nel recupero del tempo:', error);
      }
    }
    
    // Invia il tempo ogni secondo (1000ms)
    setInterval(sendCurrentTime, 1000);
    
    // Listener per i cambiamenti di tempo (opzionale, per eventi real-time)
    ableton.song.addListener('current_song_time', async () => {
      await sendCurrentTime();
    });  
    console.log('✅ Connesso ad Ableton Live');
   
  } catch (error) {
    console.error('❌ Errore durante l\'avvio del server:', error);
    process.exit(1);
  }
}

// Gestione chiusura graceful del server
process.on('SIGINT', () => {
  console.log('\n🛑 Chiusura del server...');
  
  // Chiudi tutte le connessioni WebSocket
  clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.close();
    }
  });
  
  // Disconnetti da Ableton Live
  if (ableton.isConnected) {
    ableton.disconnect();
  }
  
  process.exit(0);
});

// Avvia il server
startServer();
