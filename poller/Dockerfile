FROM node:18-alpine

WORKDIR /app

# Install dependencies
RUN npm install kafkajs @supabase/supabase-js

# Copy source
COPY index.js .

CMD ["node", "index.js"]
