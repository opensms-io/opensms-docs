# Go live

Open **Go live** under **Workspace** (`/app/go-live`). Choose **Developer activation** for shared-sender live access, or **Business verification** to submit your identity and project for review. A verified registered business or company can then apply for its own sender ID.

![Go live page showing the four developer activation checks and the Business verification tab](../assets/screens/console/go-live/developer-activation.png)

## Turn on live sending with a shared sender

The workspace owner completes the **Send live messages without a business** checklist. Verify your email, set up an authenticator in **Settings > Security**, accept the current terms and data processing agreement, and [fund the live wallet](billing.md#fund-the-live-wallet). Select **Turn on live sending** when the four checks are complete.

After activation you can send as **OPENSMS** or **TextSMS** on eligible routes. Select **Create a live key** for API sending. Verify a business to register your own sender and use routes that require one.

## Apply with a saved or new identity

To request workspace approval, choose an eligible saved identity or create one. An individual identity can support workspace approval. For a registered sender, use a registered business or company with supporting evidence. An already live developer workspace can select **Verify a business to use your own sender ID** from the same page.

![Business verification tab showing the four application stages and the Individual, Registered business and Company choices](../assets/screens/console/go-live/business-verification.png)

1. Under **About you**, enter the registered details or select an existing eligible identity.
2. Under **Your project**, enter the project details, what you plan to send and a sample message.
3. Under **Documents**, add the required registration or incorporation, address and identity evidence.
4. Under **Review and submit**, complete the displayed security and legal checks, then select **Submit for review**. The owner submits the application and can use **Refresh status** to check the outcome. If changes are requested, update the details or evidence and resubmit.

When the review asks you to verify a phone number, select the country code, enter the mobile number and select **Send code**. Enter the six-digit SMS code for that number. You can resend after one minute, and the code expires after ten minutes. The console sends the number as `phone_e164`, then submits the returned `challenge_id` with the code. See the [onboarding API reference](../reference/api/onboarding.md) for both requests.

The identity profile stores the reviewed legal details and evidence. The application also records how the workspace will use SMS. If your workspace is already live, you can save a draft and keep your existing access. If submission requires pausing live access, the form asks you to acknowledge the pause.

After approval of your business evidence, [register the sender](sender-ids.md) for the intended destinations and check its network status. Use the live wallet to pay for traffic and handle any sender registration fee from the sender invoice. See [Billing](billing.md) for funding and [Going live](../getting-started/going-live.md#create-a-live-key-and-check-readiness) for key creation and readiness checks.
