const { Kafka } = require('kafkajs');
const { createClient } = require('@supabase/supabase-js');

// Configuration from environment
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const KAFKA_BROKER = process.env.KAFKA_BROKER || 'localhost:9092';
const POLL_INTERVAL = parseInt(process.env.POLL_INTERVAL_MS) || 5000;
const TABLES = (process.env.TABLES_TO_WATCH || 'users,posts').split(',');

// State tracking (last seen timestamps for each table)
const lastSeen = new Map();

const kafka = new Kafka({
  clientId: 'supabase-poller',
  brokers: [KAFKA_BROKER],
});

const producer = kafka.producer();
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function sendToKafka(table, operation, data, timestamp) {
  const topic = `supabase.public.${table}`;

  const message = {
    operation,
    data,
    timestamp,
    source: 'supabase-poller',
  };

  await producer.send({
    topic,
    messages: [
      {
        key: data?.id?.toString() || Date.now().toString(),
        value: JSON.stringify(message),
      },
    ],
  });

  console.log(`[${new Date().toISOString()}] Sent to ${topic}: ${operation}`, data?.id);
}

async function pollTable(table) {
  try {
    // Get table columns to build query
    const { data: columns, error: colError } = await supabase
      .from(table)
      .select('*')
      .limit(1);

    if (colError) {
      console.error(`Error getting columns for ${table}:`, colError.message);
      return;
    }

    // Get primary key column (usually 'id')
    const primaryKey = 'id';

    // Build query - get recent records
    let query = supabase.from(table).select('*').order('updated_at', { ascending: false }).limit(100);

    // If we have a last seen timestamp, only get newer records
    const lastSeenTime = lastSeen.get(table);
    if (lastSeenTime) {
      query = query.gt('updated_at', lastSeenTime);
    }

    const { data: records, error } = await query;

    if (error) {
      console.error(`Error polling ${table}:`, error.message);
      return;
    }

    if (records && records.length > 0) {
      console.log(`[${table}] Found ${records.length} new/updated records`);

      for (const record of records) {
        await sendToKafka(table, 'UPSERT', record, new Date().toISOString());
      }

      // Update last seen timestamp
      const latestRecord = records[0];
      if (latestRecord.updated_at) {
        lastSeen.set(table, latestRecord.updated_at);
      }
    }
  } catch (err) {
    console.error(`Exception polling ${table}:`, err.message);
  }
}

async function pollAllTables() {
  console.log(`[${new Date().toISOString()}] Polling tables...`);

  const promises = TABLES.map(table => pollTable(table.trim()));
  await Promise.all(promises);
}

async function init() {
  console.log('='.repeat(50));
  console.log('Supabase CDC Poller Started');
  console.log('='.repeat(50));
  console.log(`Supabase URL: ${SUPABASE_URL}`);
  console.log(`Kafka Broker: ${KAFKA_BROKER}`);
  console.log(`Poll Interval: ${POLL_INTERVAL}ms`);
  console.log(`Tables: ${TABLES.join(', ')}`);
  console.log('='.repeat(50));

  // Connect to Kafka
  await producer.connect();
  console.log('Connected to Kafka');

  // Initial poll
  await pollAllTables();

  // Start polling interval
  setInterval(pollAllTables, POLL_INTERVAL);
}

init().catch(console.error);

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('Shutting down...');
  await producer.disconnect();
  process.exit(0);
});
