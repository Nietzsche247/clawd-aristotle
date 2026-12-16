# Twilio A2P Campaign Registration Fix — Hermes Agent
**Date captured:** 2026-06-24
**Context:** Aaron's Twilio A2P campaign was rejected twice. Screenshot/error showed:
- "unverifiable website"
- "issues verifying the Call to Action (CTA) provided for the campaign"

## Root cause assessment
The likely rejection is not primarily the SMS samples. Twilio/carrier reviewer could not verify the public website opt-in path described in the campaign submission.

If the campaign says users opt in via a website contact form, the reviewer must be able to find a public page where:
1. Business/brand name matches the A2P registration.
2. Website/domain/phone number are credible for the brand.
3. Contact form contains explicit SMS consent language.
4. SMS consent is optional and separate from ordinary contact-form submission.
5. Checkbox is unchecked by default.
6. Privacy Policy and Terms links are visible and public.
7. Privacy Policy says SMS opt-in/mobile numbers are not sold/shared for third-party marketing.
8. CTA language on the website matches the campaign submission.

## Website checkbox language
Use this near the phone field/contact form:

```text
? I agree to receive SMS text messages from [BUSINESS NAME] about appointment reminders, service updates, customer support replies, and account notifications. Message frequency varies. Message and data rates may apply. Reply STOP to opt out and HELP for help. Consent is not a condition of purchase. See our Privacy Policy and Terms of Service.
```

For Hermes specifically:

```text
? I agree to receive SMS text messages from Hermes Agent about account notifications, system alerts, reminders, and customer support replies. Message frequency varies. Message and data rates may apply. Reply STOP to opt out and HELP for help. Consent is not a condition of purchase. See our Privacy Policy and Terms of Service.
```

## Privacy Policy SMS clause
```text
SMS Messaging Privacy

If you opt in to receive SMS messages from us, we may use your mobile phone number to send appointment reminders, service updates, account notifications, support replies, and other messages related to your request or account.

Message frequency varies. Message and data rates may apply. You may opt out at any time by replying STOP. You may request help by replying HELP.

We do not sell, rent, or share your SMS opt-in consent or mobile phone number with third parties for their marketing purposes. SMS opt-in data and consent are used only to provide the messaging services you requested.
```

## Terms of Service SMS clause
```text
SMS Terms

By opting in to receive SMS messages from [BUSINESS NAME], you agree to receive text messages related to appointment reminders, service updates, account notifications, and customer support replies.

Message frequency varies. Message and data rates may apply. Reply STOP to cancel at any time. Reply HELP for help.

Carriers are not liable for delayed or undelivered messages. Consent to receive SMS messages is not required as a condition of purchasing any goods or services.
```

## Twilio form copy/paste
Replace `[BUSINESS NAME]`, `[WEBSITE]`, `[PHONE]`, and `[EMAIL]`.

### Campaign description
```text
This campaign is used by [BUSINESS NAME] to send customer care and account notification text messages to individuals who have explicitly opted in. Messages include appointment reminders, service updates, order or account status updates, and replies to customer inquiries. Messages are only sent to users who consent through our website contact form SMS opt-in checkbox or by texting an approved opt-in keyword to our business phone number.
```

### Sample message #1
```text
Hi {FirstName}, this is [BUSINESS NAME]. Reminder: your appointment is scheduled for {Date} at {Time}. Reply YES to confirm, RESCHEDULE to change, STOP to opt out, or HELP for help. Msg & data rates may apply.
```

### Sample message #2
```text
Hi {FirstName}, this is [BUSINESS NAME]. Your service request has been received. We will contact you with the next update. Reply STOP to opt out or HELP for help. Msg & data rates may apply.
```

### Sample message #3
```text
Hi {FirstName}, this is [BUSINESS NAME]. Your project status has been updated: {StatusUpdate}. Reply STOP to opt out or HELP for help. Msg & data rates may apply.
```

### Sample message #4
```text
Hi {FirstName}, this is [BUSINESS NAME]. We received your message and will respond as soon as possible. Reply STOP to opt out or HELP for help. Msg & data rates may apply.
```

### Sample message #5
```text
Hi {FirstName}, this is [BUSINESS NAME]. Your scheduled service window is {Date} between {StartTime} and {EndTime}. Reply STOP to opt out or HELP for help. Msg & data rates may apply.
```

### Message content checkboxes
Recommended: select only:
```text
Phone numbers
```
Do not select embedded links unless sample messages include links. Do not select lending or age-gated content unless true.

### Privacy policy link
```text
https://[WEBSITE]/privacy-policy
```
or
```text
https://[WEBSITE]/privacy
```

### Terms of service link
```text
https://[WEBSITE]/terms-of-service
```
or
```text
https://[WEBSITE]/terms
```

### How do end-users consent to receive messages?
```text
End users consent to receive SMS messages in two ways.

First, users may opt in through the contact form on our website at https://[WEBSITE]. The form includes an optional, unchecked SMS consent checkbox next to the phone number field. The checkbox states that the user agrees to receive SMS messages from [BUSINESS NAME] about appointment reminders, service updates, customer support replies, and account notifications. The disclosure includes message frequency, message and data rates, STOP opt-out instructions, HELP instructions, and links to our Privacy Policy and Terms of Service.

Second, users may opt in by texting an approved opt-in keyword such as START or YES to our business phone number. After opting in, the user receives a confirmation message explaining message frequency, STOP opt-out instructions, HELP instructions, and that message and data rates may apply.
```

### Opt-in keywords
```text
START, YES, SUBSCRIBE
```

### Opt-in message
```text
You are now opted in to receive SMS messages from [BUSINESS NAME] about appointment reminders, service updates, customer support replies, and account notifications. Message frequency varies. Msg & data rates may apply. Reply STOP to opt out or HELP for help.
```

### Opt-out keywords
```text
STOP, STOPALL, UNSUBSCRIBE, CANCEL, END, QUIT
```

### Opt-out message
```text
You have been unsubscribed from [BUSINESS NAME] SMS messages and will no longer receive texts from us. Reply START to opt back in. Reply HELP for help.
```

### Help keywords
```text
HELP, INFO
```

### Help message
```text
[BUSINESS NAME]: For help, contact us at [PHONE] or [EMAIL]. Message frequency varies. Msg & data rates may apply. Reply STOP to opt out.
```

## Before resubmitting, verify
Aaron should provide or verify:
1. Website URL used in campaign.
2. Privacy Policy URL.
3. Terms URL.
4. Screenshot/text of contact form opt-in language.

Most likely fix: update website CTA/Privacy/Terms first, then resubmit Twilio campaign with matching language.
