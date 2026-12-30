# हॉटेल प्रज्योत
Mess app: प्रज्योत मालक आणि प्रज्योत मेंबर (WebView + Firebase).

## Files
- app/src/main/assets: index.html + sync.js (मालक), member.html + member.js (मेंबर), firebase-config.js
- MainActivity.kt: print, share, backup
- .github/workflows: android.yml (APK), docs.yml (PDF)

## Setup
1. Firebase: Email/Password, Firestore, Web config -> firebase-config.js
2. firestore.rules मध्ये OWNER_UID बदलून console मध्ये Publish
3. GitHub secrets: KS_B64, KS_PASS
4. push -> Actions -> APK

## Docs
docs/flow.pdf, docs/screens.pdf, docs/TASKS.md, docs/NEW_CHAT_PROMPT.md

## सुरक्षा
Default मालक PIN आणि recovery code लगेच बदला. Password, keystore, backup file repo मध्ये टाकू नका.
