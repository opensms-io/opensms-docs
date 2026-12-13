# Going live

Open **Go live** and choose **Developer activation** or **Business verification**.

| If you need | Choose |
| --- | --- |
| A shared sender ID for your project | [Developer self-activation](#developer-self-activation). Use a platform sender as soon as the workspace owner completes the readiness checks. |
| Your own registered sender ID | [Business verification and sender registration](#business-verification-and-sender-registration). Submit a registered business or company for review, then register your sender for the destination. |

The API examples use `https://api.opensms.io`. The onboarding endpoints require a console session and the selected workspace ID. Use `$SESSION` and `$WORKSPACE` from the [quickstart](quickstart.md). SDK clients default to `https://opensms.io` and can use either API origin. See the [SDK guide](../integrate/sdk.md#client-setup).

```sh
export OPENSMS_API=https://api.opensms.io
```

![Go live page offering developer activation and business verification above the four developer readiness checks](../assets/screens/console/go-live/developer-activation.png)

## Developer self-activation

The workspace owner can turn on shared-sender live access from a sandbox workspace. Members can view the readiness checklist.

1. [Verify the owner's email address](quickstart.md#2-verify-your-email-address).
2. [Turn on two-factor authentication](#turn-on-two-factor-authentication) using an authenticator app.
3. [Accept the current terms and DPA](#accept-the-terms-of-service-and-the-dpa).
4. [Fund the live wallet](#fund-the-live-wallet) and wait for the credit to appear in Billing.
5. Select **Turn on live sending**. The workspace becomes live immediately after the server verifies the four requirements.

Read readiness via `GET /v1/onboarding/developer-live` with a workspace session. When `ready` is true, the owner can activate it:

```sh
curl -sS -X POST "$OPENSMS_API/v1/onboarding/developer-live" \
  -H "authorization: Bearer $SESSION" -H "x-workspace-id: $WORKSPACE"
```

HTTP 200 with `live_status: "live"` confirms activation. If a requirement is missing, HTTP 422 with `prerequisites_not_met` lists the missing items. Check the gate again after resolving them.

Shared-sender access uses **OPENSMS** by default or **TextSMS** where eligible. Use a route that accepts the shared sender. A route requiring a registered sender needs business verification and sender registration. Per-recipient and per-key abuse limits still apply. Proceed to [create a live key and check readiness](#create-a-live-key-and-check-readiness).

## Business verification and sender registration

1. As workspace owner, open **Go live** and choose or create a **Registered business** or **Company** identity. Enter the registered name, country, registration number and registered address.
2. Describe your project, purpose, intended traffic categories and a sample message. Provide a project URL or explain why the project is private.
3. Attach the requested evidence to the identity. This includes business registration or incorporation, proof of registered address, and government-issued ID for the proprietor or responsible director. You can submit while the files are being scanned.
4. Complete the security and legal checks displayed in **Review and submit**. Verify your email, verify your phone if the form requires it, and accept the current terms and DPA. Submit and use **Refresh status** to check the decision. If changes are requested, follow the reviewer's instructions and resubmit.
5. Once the workspace and business are approved, open **Sender IDs** to request your sender. Choose the destination and network as offered, complete the sender documentation and authorization, review any registration fees, and follow the payment and registration status. Check that the sender is active for your intended networks before attempting to use it. See [Sender IDs](../console/sender-ids.md).
6. [Fund your live wallet](#fund-the-live-wallet) for traffic and [create a live key](#create-a-live-key-and-check-readiness). The workspace application submits identity and project details for review. Wallet funding, sender registration fees and SMS charges are separate.

For API integrations, `GET /v1/onboarding/application` returns the current draft, blockers and submitted application. The owner saves the versioned draft with `PUT /v1/onboarding/application` and submits it with `POST /v1/onboarding/application/submit`. HTTP 202 confirms submission. Review and approval happen after submission. Check application and workspace status before requesting or using a registered sender.

### Upgrade an existing developer workspace

On **Go live**, select **Verify a business to use your own sender ID** and complete the same business checklist. You can choose an eligible saved business identity or create one. Saving a draft preserves live access. The form asks you to acknowledge any change that will pause live access on submission. Check workspace status during review, then register the sender after approval. Use your existing live key when the workspace and sender are ready, or create a new one if needed.

## Fund the live wallet

Live traffic is prepaid. Either method sets `wallet_funded` to `approved` once money is confirmed; starting a payment does not.

**Card or mobile money.** Owner, admin or finance session (or an API key with `wallet:topup`) calls `POST /v1/wallet/topups` with `X-Environment: live`, `amount`, `currency`, `channel` (`card`, `mobile_money` or `bank_transfer`) and the payer `email`, which must belong to a verified workspace member. The response contains an `authorization_url` to send the payer to. The wallet is credited only when the payment provider confirms it. A payer email that does not belong to a verified workspace member gets `403` `"payer email must belong to a verified workspace member"`.

With a live key (`sk_live_`, scope `wallet:topup`), which needs no `X-Environment` header:

<!-- tabs label="Top up the live wallet" -->
```sh tab="cURL" title="Terminal"
curl -s -X POST $OPENSMS_API/v1/wallet/topups \
  -H "authorization: Bearer $OPENSMS_API_KEY" -H 'content-type: application/json' \
  -H 'idempotency-key: topup-2026-09-24-001' \
  -d '{"amount":"5000.00","currency":"KES","channel":"mobile_money","email":"billing@acme.co.ke"}'
```

```ts tab="TypeScript" logo="typescript" title="top-up.ts"
const opensms = new Opensms({ apiKey: process.env.OPENSMS_API_KEY! });

const topup = await opensms.wallet.createTopup(
  { amount: '5000.00', currency: 'KES', channel: 'mobile_money', email: 'billing@acme.co.ke' },
  { idempotencyKey: 'topup-2026-09-24-001' },
);

console.log(topup.authorizationUrl); // send the payer here
```

```python tab="Python" logo="python" title="top_up.py"
client = Opensms(api_key=os.environ["OPENSMS_API_KEY"])

topup = client.wallet.create_topup(
    amount="5000.00",
    currency="KES",
    channel="mobile_money",
    email="billing@acme.co.ke",
    idempotency_key="topup-2026-09-24-001",
)

print(topup["authorization_url"])  # send the payer here
```

```go tab="Go" logo="golang" title="main.go"
client, err := opensms.NewClient(os.Getenv("OPENSMS_API_KEY"))
if err != nil {
	log.Fatal(err)
}

topup, err := client.Wallet.CreateTopup(context.Background(), opensms.CreateTopupParams{
	Amount:   "5000.00",
	Currency: "KES",
	Channel:  "mobile_money",
	Email:    "billing@acme.co.ke",
}, opensms.WithIdempotencyKey("topup-2026-09-24-001"))
if err != nil {
	log.Fatal(err)
}
fmt.Println(topup.AuthorizationURL) // send the payer here
```

```php tab="PHP" logo="php" title="top-up.php"
$opensms = new Client(getenv('OPENSMS_API_KEY'));

$topup = $opensms->wallet->createTopup([
    'amount' => '5000.00',
    'currency' => 'KES',
    'channel' => 'mobile_money',
    'email' => 'billing@acme.co.ke',
], ['idempotencyKey' => 'topup-2026-09-24-001']);

echo $topup['authorization_url'], PHP_EOL; // send the payer here
```

```java tab="Java" logo="java" title="TopUp.java"
OpensmsClient opensms = new OpensmsClient(System.getenv("OPENSMS_API_KEY"));

Topup topup = opensms.wallet().createTopup(
    new TopupParams("5000.00", "KES", "mobile_money", "billing@acme.co.ke"),
    RequestOptions.idempotencyKey("topup-2026-09-24-001"));

System.out.println(topup.authorizationUrl); // send the payer here
```

```csharp tab="C#" logo="dotnet" title="Program.cs"
using var client = new OpensmsClient(Environment.GetEnvironmentVariable("OPENSMS_API_KEY")!);

var topup = await client.Wallet.CreateTopupAsync(new CreateTopupParams
{
    Amount = "5000.00",
    Currency = "KES",
    Channel = "mobile_money",
    Email = "billing@acme.co.ke",
}, new RequestOptions { IdempotencyKey = "topup-2026-09-24-001" });

Console.WriteLine(topup.AuthorizationUrl); // send the payer here
```

```ruby tab="Ruby" logo="ruby" title="top_up.rb"
client = Opensms::Client.new(api_key: ENV.fetch("OPENSMS_API_KEY"))

topup = client.wallet.create_topup(
  amount: "5000.00",
  currency: "KES",
  channel: "mobile_money",
  email: "billing@acme.co.ke",
  idempotency_key: "topup-2026-09-24-001"
)

puts topup[:authorization_url] # send the payer here
```

```rust tab="Rust" logo="rust" title="src/main.rs"
let client = Client::new(std::env::var("OPENSMS_API_KEY").unwrap())?;

let params = CreateTopup {
    amount: "5000.00".into(),
    currency: "KES".into(),
    channel: "mobile_money".into(),
    email: "billing@acme.co.ke".into(),
};
let topup = client
    .wallet()
    .create_topup_with(&params, &RequestOptions::idempotency_key("topup-2026-09-24-001"))
    .await?;

println!("{}", topup.authorization_url.as_deref().unwrap_or_default()); // send the payer here
```

```swift tab="Swift" logo="swift" title="main.swift"
let apiKey = ProcessInfo.processInfo.environment["OPENSMS_API_KEY"] ?? ""
let opensms = try OpensmsClient(apiKey: apiKey)

let topup = try await opensms.wallet.createTopup(
    .init(amount: "5000.00", currency: "KES", channel: "mobile_money", email: "billing@acme.co.ke"),
    idempotencyKey: "topup-2026-09-24-001"
)

print(topup.authorizationUrl ?? "") // send the payer here
```
<!-- /tabs -->

A sandbox key gets `422` `"sandbox wallets cannot use payment providers"`.

**Bank transfer.** Upload the proof of transfer. This needs a browser session of an owner, admin or finance member with two-factor authentication on, `X-Environment: live`, and an `Idempotency-Key`:

```sh
curl -s -X POST $OPENSMS_API/v1/wallet/topups/manual \
  -H "authorization: Bearer $SESSION" -H "x-workspace-id: $WORKSPACE" \
  -H 'x-environment: live' -H 'idempotency-key: manual-1' \
  -F amount=5000.00 -F currency=KES -F file=@proof.png
```

```json
{"id":"0e91734d-ff9d-43e5-90cd-2d4cdc5659a8","status":"awaiting_approval"}
```

A finance operator then approves the payment, which credits the wallet. That approval also requires a clean malware scan of the proof; until the scan is clean it is refused with `422` `"A clean malware scan of the payment proof is required."`

## Accept the terms of service and the DPA

List the current versions, then accept each one with the exact version string:

```sh
curl -s $OPENSMS_API/v1/legal/documents -H "authorization: Bearer $SESSION" -H "x-workspace-id: $WORKSPACE"
```

```json
{"documents":[
  {"id":"ddad007d-0ac9-4823-b083-d2965a7af750","document":"dpa","version":"1.0","url":"https://opensms.io/legal/dpa/1.0","published_at":"2026-09-24T07:08:21.163602+03:00"},
  {"id":"30ca7041-ca82-4eaa-94ea-422969ca10ca","document":"privacy","version":"1.0","url":"https://opensms.io/legal/privacy/1.0","published_at":"2026-09-24T07:08:21.163602+03:00"},
  {"id":"1d1ef5b2-dfa8-45dd-a3b0-83bdc600c08f","document":"terms","version":"1.0","url":"https://opensms.io/legal/terms/1.0","published_at":"2026-09-24T07:08:21.163602+03:00"}
]}
```

```sh
curl -s -X POST $OPENSMS_API/v1/legal/accept \
  -H "authorization: Bearer $SESSION" -H "x-workspace-id: $WORKSPACE" \
  -H 'content-type: application/json' -d '{"document":"terms","version":"1.0"}'
```

```json
{"accepted_at":"2026-09-24T07:24:58.433494+03:00","document":"terms","id":6,"version":"1.0","workspace_id":"f98e3f20-d354-493d-b003-c39d945e29db"}
```

Repeat with `"document":"dpa"`. Accepting the same version again returns the original receipt. A version that is not the current one returns `409` with `"code":"legal_version_not_current"`. `GET /v1/legal/acceptances` shows what you have accepted. Only the terms and the DPA gate going live; the privacy notice does not.

## Turn on two-factor authentication

Use **Settings > Security** to connect an authenticator app and confirm a current code. The API flow uses `POST /v1/auth/2fa/setup` and `POST /v1/auth/2fa/enable`. Developer self-activation requires the owner's authenticator. Turn it on before creating a live API key. See [two-factor authentication](../console/settings.md).

## Create a live key and check readiness

Once the workspace status is `live`, owners and admins can create a live key from **Developer > API keys** with their authenticator. Use `"test": false` with the API. If the API returns `two_factor_required`, enable the authenticator before retrying. The key defaults to `messages:read` and `messages:write`.

```sh
curl -s -X POST $OPENSMS_API/v1/keys \
  -H "authorization: Bearer $SESSION" -H "x-workspace-id: $WORKSPACE" \
  -H 'content-type: application/json' -d '{"label":"live","test":false}'
```

```json
{"key":"sk_live_ya8M-wVQ...","key_info":{"id":"44da5572-01ad-41a6-a70f-368ddb0a778d","prefix":"sk_live_","label":"live","scopes":["messages:read","messages:write"],"created_at":"2026-09-24T07:27:28.844455+03:00","last_used_at":null}}
```

If the workspace is still in sandbox or in review, the API refuses live key creation:

```json
{"type":"about:blank","title":"Forbidden","status":403,"code":"live_key_not_ready","detail":"Live keys require an approved, eligible live workspace."}
```

Before sending, confirm the target country has an eligible live route and price, the wallet has funds, and the shared or registered sender is available for the destination. Check the console's [Routes](../console/routes.md) and [Billing](../console/billing.md) pages. For a registered sender, also check the sender's network status in **Sender IDs**. When you are ready to test actual delivery, use a handset you control and read the resulting message by ID as in the [quickstart](quickstart.md#5-check-the-status).

Things that change when you switch from `sk_test_` to `sk_live_`:

- Live data is separate. Recreate webhooks, templates and contacts in live; they do not carry over from the sandbox.
- Messages cost money and can be refused with `402` (insufficient funds or spend cap). See [billing and wallet](../integrate/billing-and-wallet.md).
- Destinations must have a live route and price, or the send is refused with `422` `"no eligible live route"` or `"no verified live price"`.
- Country rules apply: quiet hours, do-not-disturb registries for marketing traffic, and content rules. See [sending messages](../integrate/sending-messages.md#why-a-message-is-refused).
- Carriers send delivery reports, so messages go `queued`, `sending`, `sent`, then `delivered`, `failed` or `expired`.

A live payment review hold (set by operators after a disputed payment) pauses live sending with `403` `"live sending is paused pending payment review"` until it is resolved.
