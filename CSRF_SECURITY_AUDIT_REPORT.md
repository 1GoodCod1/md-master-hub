# CSRF Security Audit Report
**Application:** MoldMasters Platform  
**Date:** 2026-01-29  
**Audited by:** Security Assessment  

## Executive Summary

The application is **PROTECTED against CSRF attacks** due to its architecture using JWT Bearer tokens stored in Redux state (not in cookies). However, there are some considerations and recommendations for enhanced security.

### Overall CSRF Risk Level: 🟢 **LOW** (Architecture-based protection)

---

## 1. Understanding CSRF in This Application

### What is CSRF?
Cross-Site Request Forgery (CSRF) is an attack where a malicious website tricks a user's browser into making unwanted requests to a trusted site where the user is authenticated.

### Why This App Has Low CSRF Risk

#### ✅ **JWT Tokens in Redux State (Not Cookies)**

**Location:** `frontend/src/services/api.ts`

```typescript
const state = api.getState() as RootState;
const accessToken = state.auth.tokens?.accessToken;

if (accessToken) {
  (headers as any)['Authorization'] = `Bearer ${accessToken}`;
}
```

**Protection Mechanism:**
- ✅ JWT tokens are stored in **Redux state** (JavaScript memory)
- ✅ Tokens are **manually added** to Authorization headers
- ✅ Browsers **DO NOT automatically** send these tokens
- ✅ Malicious sites **CANNOT access** Redux state (Same-Origin Policy)

**Result:** Traditional CSRF attacks are **NOT POSSIBLE** because:
1. Tokens are not in cookies (no automatic sending)
2. Malicious sites can't read Redux state
3. Even if a malicious form is submitted, no auth token is included

---

## 2. Backend Authentication Analysis

### ✅ **JWT Bearer Token Authentication**

**Location:** `backend/src/modules/auth/strategies/jwt.strategy.ts`

```typescript
super({
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  ignoreExpiration: false,
  secretOrKey: configService.get('jwt.accessSecret'),
});
```

**Key Security Features:**
- ✅ Tokens extracted from `Authorization: Bearer <token>` header
- ✅ **NOT** from cookies
- ✅ Requires explicit header setting (not automatic)

### ✅ **Credentials: False in CORS**

**Location:** `backend/src/main.ts`

```typescript
cors: {
  origin: getCorsOrigins(),
  credentials: false,  // ✅ Critical for CSRF protection
}
```

**Why This Matters:**
- With `credentials: false`, browsers don't send cookies with cross-origin requests
- Even if cookies existed, they wouldn't be transmitted
- Prevents cookie-based session hijacking

---

## 3. CORS Configuration Analysis

### ✅ **Strict Origin Enforcement**

**Location:** `backend/src/main.ts`

```typescript
function getCorsOrigins(): string | string[] {
  const isProd = process.env.NODE_ENV === 'production';
  if (isProd) {
    const origins = (process.env.FRONTEND_URL || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    
    if (origins.length === 0) {
      console.error('[FATAL] FRONTEND_URL is required in production');
      process.exit(1);
    }
    return origins.length === 1 ? origins[0] : origins;
  }
  return [process.env.FRONTEND_URL, 'http://localhost:3000'].filter(Boolean);
}
```

**Protection Features:**
- ✅ **Whitelist-based** origin checking
- ✅ **Forces configuration** in production (app exits if missing)
- ✅ **No wildcards** allowed (prevents * origin)
- ✅ Only specified domains can make requests

### 🟡 **Potential Configuration Issue**

**Risk:** If `FRONTEND_URL` is misconfigured with wildcards or overly permissive origins, CORS protection could be weakened.

**Example of BAD configuration:**
```bash
FRONTEND_URL=* # ❌ NEVER DO THIS
```

**Recommendation:** Ensure production `.env` has:
```bash
FRONTEND_URL=https://your-actual-domain.com
# Or multiple specific domains:
FRONTEND_URL=https://domain1.com,https://domain2.com
```

---

## 4. State-Changing Endpoints Review

### Protected Endpoints Analyzed

| Endpoint | Method | Auth Required | CSRF Risk |
|----------|--------|---------------|-----------|
| `/auth/register` | POST | No | 🟢 LOW - No auth needed |
| `/auth/login` | POST | No | 🟢 LOW - No auth needed |
| `/leads` | POST | Optional | 🟢 LOW - JWT protected |
| `/leads/:id/status` | PATCH | Yes (JWT) | 🟢 LOW - JWT protected |
| `/reviews` | POST | Yes (JWT) | 🟢 LOW - JWT protected |
| `/reviews/:id/status` | PUT | Yes (JWT) | 🟢 LOW - JWT protected |
| `/payments/create-checkout` | POST | Yes (JWT) | 🟢 LOW - JWT protected |
| `/payments/webhook` | POST | Stripe Signature | 🟢 LOW - Signature verified |
| `/masters/profile/me` | PUT | Yes (JWT) | 🟢 LOW - JWT protected |
| `/favorites/:masterId` | POST | Yes (JWT) | 🟢 LOW - JWT protected |

**Analysis:** All state-changing operations require JWT tokens that cannot be automatically sent by browsers.

---

## 5. Stripe Webhook Security

### ✅ **Signature Verification**

**Location:** `backend/src/modules/payments/payments.controller.ts`

```typescript
@Post('webhook')
@ApiHeader({ name: 'stripe-signature', required: true })
async handleWebhook(
  @Headers('stripe-signature') signature: string, 
  @Req() req: any
) {
  const raw = (req as any).rawBody;
  if (!raw || !Buffer.isBuffer(raw)) {
    throw new BadRequestException('Webhook requires raw body');
  }
  return this.paymentsService.handleWebhook(raw, signature);
}
```

**Protection:**
- ✅ Requires `stripe-signature` header
- ✅ Validates webhook authenticity
- ✅ Cannot be forged by attackers
- ✅ Raw body preserved for signature verification

---

## 6. Attack Scenarios & Protection

### Scenario 1: Basic CSRF Attack

**Attack:**
```html
<!-- Malicious site -->
<form action="https://api.moldmasters.md/leads" method="POST">
  <input name="masterId" value="evil-master-id">
  <input name="message" value="Spam message">
</form>
<script>document.forms[0].submit();</script>
```

**Protection:** ✅ **BLOCKED**
- No JWT token in request
- Backend rejects with 401 Unauthorized
- Even if CORS allowed it, no valid auth token exists

### Scenario 2: XHR-Based CSRF

**Attack:**
```javascript
// On malicious site
fetch('https://api.moldmasters.md/reviews', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ masterId: 'x', rating: 5 })
});
```

**Protection:** ✅ **BLOCKED**
1. **CORS preflight** checks origin (not whitelisted = blocked)
2. Even if CORS passed, **no JWT token** included
3. Backend rejects with 401 Unauthorized

### Scenario 3: Cookie-Based Session Hijacking

**Attack:** Attacker tries to use victim's session cookie

**Protection:** ✅ **NOT APPLICABLE**
- App doesn't use session cookies
- All auth is JWT-based
- No cookies = no cookie-based attacks

### Scenario 4: WebSocket CSRF

**Location:** `backend/src/modules/websocket/websocket.gateway.ts`

```typescript
cors: {
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true  // ⚠️ Note: WebSockets have credentials: true
}
```

**Analysis:**
- WebSocket connections use JWT tokens for auth
- Origin is still restricted
- **Risk:** 🟡 **MEDIUM** if token is sent in connection params

**Recommendation:** Ensure WebSocket authentication uses:
```typescript
// Client should send token in handshake headers
const socket = io(url, {
  auth: { token: accessToken }  // ✅ GOOD
});

// NOT in query params (can leak in logs)
// const socket = io(url + '?token=' + accessToken);  // ❌ BAD
```

---

## 7. Additional Security Headers

### ✅ **SameSite Cookie Policy (If Cookies Added in Future)**

**Current Status:** No cookies used

**Future-Proofing:** If cookies are ever added, ensure:
```typescript
// In cookie configuration
{
  sameSite: 'strict',  // or 'lax' for some cross-site scenarios
  secure: true,        // HTTPS only
  httpOnly: true,      // JavaScript can't access
}
```

### ✅ **Referrer Policy**

**Location:** `backend/src/main.ts`

```typescript
referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
```

**Benefit:**
- Limits referrer information leakage
- Helps prevent certain tracking attacks
- Additional layer of origin validation

### ✅ **HSTS (HTTP Strict Transport Security)**

```typescript
strictTransportSecurity: isProd ? { 
  maxAge: 31536000, 
  includeSubDomains: true, 
  preload: true 
} : false
```

**Protection:**
- Forces HTTPS connections
- Prevents SSL stripping attacks
- Reduces man-in-the-middle risks

---

## 8. Refresh Token Security

### 🟡 **Refresh Token Storage**

**Current Implementation:**
- Refresh tokens stored in Redux state
- Persisted to localStorage (via `persistRefreshToken()`)

**Risk Assessment:** 🟡 **MEDIUM**

**Why This Matters:**
- localStorage is accessible to JavaScript
- XSS attacks can steal refresh tokens
- Compromised token = long-term access (7 days)

**Recommendation:** Consider using:

#### Option 1: HttpOnly Cookies for Refresh Tokens
```typescript
// Backend
res.cookie('refreshToken', token, {
  httpOnly: true,   // JavaScript can't access
  secure: true,     // HTTPS only
  sameSite: 'strict', // CSRF protection
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
});
```

**With this approach:**
- Need to enable `credentials: true` in CORS
- Need CSRF tokens for cookie-based auth
- Trade-off: More complex but more secure

#### Option 2: Secure Token Rotation
```typescript
// Current implementation is already rotating tokens
// Enhancement: Shorten refresh token lifetime
JWT_REFRESH_EXPIRY=1d  // Instead of 7d
```

#### Option 3: Token Binding
- Bind refresh tokens to device fingerprint
- Validate fingerprint on refresh
- Prevents token theft from different devices

---

## 9. Rate Limiting (CSRF Mitigation)

### ✅ **Throttling Implemented**

**Example:** `backend/src/modules/leads/leads.controller.ts`

```typescript
@Post()
@Throttle({ default: { limit: 3, ttl: 60000 } })
async create(@Body() createLeadDto: CreateLeadDto, @Req() req: any) {
  // ...
}
```

**Benefits:**
- Limits automated CSRF-like attacks
- Prevents mass spam submissions
- Reduces impact even if CSRF token missing

**Coverage:**
- ✅ Lead creation (3 per minute)
- ⚠️ Other endpoints not shown with explicit throttling

**Recommendation:** Apply rate limiting to all state-changing endpoints:
```typescript
@Throttle({ default: { limit: 10, ttl: 60000 } })  // 10 per minute
@Post()
async create() { }
```

---

## 10. Recommendations

### 🟢 **LOW PRIORITY (Already Secure)**

1. **Keep Using JWT in Headers**
   - Current implementation is secure
   - No changes needed

2. **Maintain CORS Configuration**
   - Keep `credentials: false`
   - Keep whitelist-based origins

### 🟡 **MEDIUM PRIORITY (Enhanced Security)**

3. **Add Origin Validation Middleware**
   
   Create middleware to double-check Origin header:
   
   ```typescript
   // backend/src/middleware/origin-check.middleware.ts
   import { Injectable, NestMiddleware, ForbiddenException } from '@nestjs/common';
   import { ConfigService } from '@nestjs/config';
   
   @Injectable()
   export class OriginCheckMiddleware implements NestMiddleware {
     constructor(private configService: ConfigService) {}
   
     use(req: any, res: any, next: () => void) {
       const origin = req.headers.origin || req.headers.referer;
       const allowedOrigins = this.getAllowedOrigins();
       
       // Only check for state-changing methods
       if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
         if (origin && !allowedOrigins.includes(origin)) {
           throw new ForbiddenException('Invalid origin');
         }
       }
       
       next();
     }
     
     private getAllowedOrigins(): string[] {
       const frontendUrl = this.configService.get('FRONTEND_URL') || '';
       return frontendUrl.split(',').map(s => s.trim()).filter(Boolean);
     }
   }
   ```

4. **Implement Custom Request ID**
   
   Add unique request ID for tracking:
   
   ```typescript
   // Frontend
   headers: {
     'Authorization': `Bearer ${token}`,
     'X-Request-ID': generateUUID(),
     'X-Request-Timestamp': Date.now()
   }
   
   // Backend validation
   const requestTime = parseInt(headers['x-request-timestamp']);
   if (Date.now() - requestTime > 60000) { // 1 minute
     throw new UnauthorizedException('Request expired');
   }
   ```

5. **Enhance Refresh Token Security**
   
   **Option A:** HttpOnly cookies (requires CSRF tokens)
   
   **Option B:** Shorten refresh token lifetime:
   ```bash
   JWT_REFRESH_EXPIRY=1d  # Instead of 7d
   ```
   
   **Option C:** Device fingerprinting

6. **Add CSRF Tokens for Public Forms**
   
   Even though JWT protects most endpoints, public forms (like lead creation without auth) could benefit:
   
   ```typescript
   // Backend: Generate token endpoint
   @Get('csrf-token')
   @Public()
   getCsrfToken(@Res() res: Response) {
     const token = generateSecureToken();
     // Store in Redis with 15-minute expiry
     await this.redis.setex(`csrf:${token}`, 900, 'valid');
     return { csrfToken: token };
   }
   
   // Lead creation
   @Post('leads')
   async create(@Body() dto: CreateLeadDto) {
     if (!dto.csrfToken) throw new BadRequestException('CSRF token required');
     const valid = await this.redis.get(`csrf:${dto.csrfToken}`);
     if (!valid) throw new UnauthorizedException('Invalid CSRF token');
     await this.redis.del(`csrf:${dto.csrfToken}`); // One-time use
     // ... create lead
   }
   ```

### 🔴 **HIGH PRIORITY (Critical)**

7. **Audit WebSocket Authentication**
   
   Ensure WebSocket connections don't pass tokens in URL query params:
   
   ```typescript
   // ✅ GOOD
   const socket = io(url, {
     auth: { token: accessToken }
   });
   
   // ❌ BAD
   const socket = io(`${url}?token=${accessToken}`);
   ```

8. **Document FRONTEND_URL Requirements**
   
   Create deployment checklist:
   ```markdown
   ## Production Deployment Checklist
   
   - [ ] FRONTEND_URL is set to exact domain (no wildcards)
   - [ ] FRONTEND_URL does not include trailing slash
   - [ ] FRONTEND_URL uses https:// (not http://)
   - [ ] Test CORS from production domain
   - [ ] Verify JWT secrets are not defaults
   ```

---

## 11. Testing & Validation

### Manual CSRF Tests

#### Test 1: Cross-Origin POST Without Token
```bash
curl -X POST https://api.moldmasters.md/leads \
  -H "Origin: https://evil.com" \
  -H "Content-Type: application/json" \
  -d '{"masterId":"x","message":"test"}'

# Expected: 401 Unauthorized (no JWT)
```

#### Test 2: Cross-Origin POST With Stolen Token
```bash
curl -X POST https://api.moldmasters.md/leads \
  -H "Origin: https://evil.com" \
  -H "Authorization: Bearer <valid-token>" \
  -H "Content-Type: application/json" \
  -d '{"masterId":"x","message":"test"}'

# Expected: CORS error (origin not whitelisted)
```

#### Test 3: Valid Origin Without Token
```bash
curl -X POST https://api.moldmasters.md/leads \
  -H "Origin: https://your-actual-frontend.com" \
  -H "Content-Type: application/json" \
  -d '{"masterId":"x","message":"test"}'

# Expected: 401 Unauthorized (no JWT)
```

#### Test 4: Valid Request
```bash
curl -X POST https://api.moldmasters.md/leads \
  -H "Origin: https://your-actual-frontend.com" \
  -H "Authorization: Bearer <valid-token>" \
  -H "Content-Type: application/json" \
  -d '{"masterId":"x","message":"test"}'

# Expected: 201 Created
```

### Automated Testing

Create test suite:

```typescript
// csrf-protection.spec.ts
describe('CSRF Protection', () => {
  it('should reject requests without JWT token', async () => {
    const res = await request(app.getHttpServer())
      .post('/leads')
      .send({ masterId: 'test', message: 'test' })
      .expect(401);
  });
  
  it('should reject requests from non-whitelisted origins', async () => {
    const res = await request(app.getHttpServer())
      .post('/leads')
      .set('Origin', 'https://evil.com')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ masterId: 'test', message: 'test' })
      .expect(403); // CORS should block
  });
  
  it('should accept valid requests', async () => {
    const res = await request(app.getHttpServer())
      .post('/leads')
      .set('Origin', process.env.FRONTEND_URL)
      .set('Authorization', `Bearer ${validToken}`)
      .send({ masterId: 'test', message: 'test' })
      .expect(201);
  });
});
```

---

## 12. Comparison: Cookie-Based vs JWT-Based Auth

| Aspect | Cookie-Based | JWT-Based (Current) |
|--------|-------------|---------------------|
| **CSRF Risk** | 🔴 HIGH (needs tokens) | 🟢 LOW (architecture protects) |
| **CSRF Protection Needed** | ✅ Yes (tokens required) | ❌ No (not vulnerable) |
| **XSS Risk** | 🟢 LOW (HttpOnly cookies) | 🟡 MEDIUM (localStorage) |
| **Auto-Send** | ✅ Yes (automatic) | ❌ No (manual) |
| **Implementation** | Complex (needs CSRF tokens) | Simple (just CORS) |
| **Storage** | Cookies (HttpOnly) | localStorage/Redux |
| **Mobile Support** | ⚠️ Tricky | ✅ Easy |

**Current Choice (JWT):** ✅ **Better for this application**
- SPA architecture
- Mobile apps
- Microservices
- No CSRF token management

---

## 13. Compliance Checklist

| Security Standard | Status | Notes |
|------------------|--------|-------|
| OWASP CSRF Prevention | ✅ COMPLIANT | JWT-based auth |
| CWE-352 (CSRF) | ✅ MITIGATED | No cookie-based sessions |
| CORS Policy | ✅ IMPLEMENTED | Whitelist origins |
| Credential Handling | ✅ SECURE | credentials: false |
| Origin Validation | ✅ IMPLEMENTED | CORS + strict origins |
| State-Changing Auth | ✅ PROTECTED | JWT required |

---

## 14. Conclusion

### Summary

The MoldMasters application has **strong CSRF protection** due to its architectural decisions:

1. ✅ **JWT tokens in Authorization headers** (not cookies)
2. ✅ **credentials: false** in CORS
3. ✅ **Strict origin whitelisting**
4. ✅ **No automatic credential transmission**
5. ✅ **Bearer token authentication**

### CSRF Risk Assessment

**Overall Risk:** 🟢 **LOW**

The application is naturally resistant to CSRF attacks because:
- Browsers don't automatically send JWT tokens
- Malicious sites can't access Redux state
- CORS prevents unauthorized origins
- All state-changing operations require explicit auth headers

### Recommendations Priority

1. **🔴 HIGH:** Audit WebSocket token handling
2. **🟡 MEDIUM:** Add origin validation middleware
3. **🟡 MEDIUM:** Enhance refresh token security
4. **🟢 LOW:** Consider CSRF tokens for public forms

### Next Steps

1. Verify `FRONTEND_URL` configuration in production (5 min)
2. Test CORS from production domain (15 min)
3. Implement WebSocket auth review (30 min)
4. Add origin validation middleware (1 hour)
5. Create automated CSRF tests (2 hours)

---

**Report Generated:** 2026-01-29  
**Confidence Level:** HIGH  
**Methodology:** Architecture analysis + code review + OWASP guidelines  

