# Reader feedback form (Google Forms)

Make it at forms.google.com → Blank form. Title: "MCU: A Retelling – Reader feedback".

Settings (gear / Settings tab):
- Responses → Collect email addresses: **Do not collect**
- Responses → Limit to 1 response: **off** (that option would make people sign in)
- Presentation → Show link to submit another response: on

Questions (tick "Required" only on the first three):
1. **Did you like the writing style?** – Linear scale 1–5 (1 = Not at all, 5 = Loved it), plus an optional short-answer "Why?"
2. **Did you like the layout of the website?** – Linear scale 1–5 (1 = Hard to use, 5 = Loved it)
3. **Up to which chapter have you read?** – Dropdown: Introduction, Chapter 1 … Chapter 72, "Finished everything so far"
4. **Any suggestions?** – Paragraph

Then press **Send** → the link icon → copy the link, and paste it into `content/feedback.json` as "formUrl". Commit and push. The site shows the form inside its Feedback page (the ✉️ button at the top right).
