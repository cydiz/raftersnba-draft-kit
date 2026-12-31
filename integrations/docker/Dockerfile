FROM node:22-alpine

WORKDIR /app
COPY package.json LICENSE README.md ./
COPY bin ./bin
COPY src ./src
COPY examples ./examples

RUN chown -R node:node /app
USER node

ENTRYPOINT ["node", "/app/bin/raftersnba-kit.js"]
CMD ["--help"]
