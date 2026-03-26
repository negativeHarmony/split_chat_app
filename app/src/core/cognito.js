// ============================================================
// AWS Cognito Configuration
// ============================================================
// Replace the placeholder values below with your actual
// AWS Cognito User Pool configuration.
//
// To set up Cognito for this app:
//   1. Create a Cognito User Pool in the AWS Console
//   2. Create an App Client (public client, NO client secret)
//   3. Configure a Cognito domain (managed or custom)
//   4. Under "App client settings", enable:
//      - Authorization code grant
//      - openid, email, profile scopes
//   5. Add the redirect URI printed in the console to
//      "Allowed callback URLs" and "Allowed sign-out URLs"
// ============================================================

const COGNITO_CONFIG = {
  // Your Cognito User Pool region (e.g., 'us-east-1')
  region: 'eu-north-1',

  // Your Cognito User Pool ID (e.g., 'us-east-1_AbCdEfGhI')
  userPoolId: 'eu-north-1_Ec1bO5fOJ',

  // Your App Client ID (public client, no secret)
  clientId: '4gitn2b2r1gkfvst81t3tsoe8i',

  // Your Cognito domain prefix
  // If using managed domain: 'your-prefix'
  // The full domain becomes: your-prefix.auth.{region}.amazoncognito.com
  domainPrefix: 'eu-north-1ec1bo5foj',

  // OAuth scopes to request
  scopes: ['openid', 'email', 'phone', 'profile'],
}

// Construct the full Cognito domain
const cognitoDomain = `${COGNITO_CONFIG.domainPrefix}.auth.${COGNITO_CONFIG.region}.amazoncognito.com`

// Discovery document for OAuth2 endpoints
// These are the standard Cognito OAuth2 endpoints used in the PKCE flow
const discovery = {
  authorizationEndpoint: `https://${cognitoDomain}/oauth2/authorize`,
  tokenEndpoint: `https://${cognitoDomain}/oauth2/token`,
  revocationEndpoint: `https://${cognitoDomain}/oauth2/revoke`,
  userInfoEndpoint: `https://${cognitoDomain}/oauth2/userInfo`,
}

/**
 * Decode a JWT token payload without verification.
 * Useful for extracting user info from the ID token on the client side.
 * Actual token verification should happen on the backend.
 */
function decodeJwtPayload(token) {
  try {
    const payload = token.split('.')[1]
    // Convert base64url to base64
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const decoded = atob(base64)
    return JSON.parse(decoded)
  } catch (e) {
    console.log('Error decoding JWT payload:', e)
    return null
  }
}

/**
 * Check whether a JWT token is expired (or will expire within `bufferSeconds`).
 * Returns true if expired, false if still valid.
 */
function isTokenExpired(token, bufferSeconds = 60) {
  const payload = decodeJwtPayload(token)
  if (!payload || !payload.exp) return true
  const now = Math.floor(Date.now() / 1000)
  return payload.exp < now + bufferSeconds
}

/**
 * Refresh tokens using the Cognito token endpoint.
 *
 * Sends:  grant_type=refresh_token, client_id, refresh_token
 * Returns: { access_token, id_token, token_type, expires_in }
 *
 * NOTE: Cognito does NOT return a new refresh_token — the existing
 * one remains valid until it expires (default 30 days).
 */
async function refreshTokens(refreshToken) {
  const body =
    `grant_type=refresh_token` +
    `&client_id=${COGNITO_CONFIG.clientId}` +
    `&refresh_token=${encodeURIComponent(refreshToken)}`

  const response = await fetch(discovery.tokenEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })

  if (!response.ok) {
    const errorData = await response.text()
    console.log('=== Token Refresh Failed ===')
    console.log('Status:', response.status)
    console.log('Body:', errorData)
    console.log('============================')
    throw new Error(`Token refresh failed: ${response.status}`)
  }

  const data = await response.json()
  console.log('=== Tokens Refreshed Successfully ===')
  console.log('New Access Token:', data.access_token?.substring(0, 40) + '...')
  console.log('New ID Token:', data.id_token?.substring(0, 40) + '...')
  console.log('Expires In:', data.expires_in)
  console.log('=====================================')
  return data
}

/**
 * Build the Cognito logout URL.
 * Opening this in the browser clears Cognito's session cookie
 * so the user is prompted to log in again next time.
 */
function getCognitoLogoutUrl(redirectUri) {
  return (
    `https://${cognitoDomain}/logout?` +
    `client_id=${COGNITO_CONFIG.clientId}&` +
    `logout_uri=${encodeURIComponent(redirectUri)}`
  )
}

export {
  COGNITO_CONFIG,
  discovery,
  decodeJwtPayload,
  isTokenExpired,
  refreshTokens,
  getCognitoLogoutUrl,
}
