import Keycloak from 'keycloak-js';

// This connects our React app to the Keycloak server we set up in Docker
const keycloak = new Keycloak({
  url: 'http://localhost:8080',
  realm: 'support-ticket',
  clientId: 'support-ticket-client', // The client we created earlier!
});

export default keycloak;