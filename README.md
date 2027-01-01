# Objkt Bulk Transfer Paste

Paste a column of Tezos addresses into [Objkt](https://objkt.com) to prepare a transfer of **one edition per recipient**. The script fills the form only. It never clicks Transfer tokens or signs a transaction.

## Install or upgrade

1. Install [Tampermonkey](https://www.tampermonkey.net/) and enable userscripts in your browser.
2. Open [Objkt-Bulk-Paste.user.js](Objkt-Bulk-Paste.user.js) and copy the raw file contents.
3. In Tampermonkey, edit the existing **Objkt Bulk Paste** script or create one if absent. Replace the entire editor contents, save and refresh Objkt. Keep only one copy enabled.

## Use

Open a fresh English-language Transfer dialog for a single token. Paste two or more raw addresses into the first empty Recipient field. Use one per line, or separate with commas, semicolons or whitespace. No headers, amounts or .tez names. Single-address pastes are unchanged.

The script checks tz1–tz4 and KT1 address checksums, duplicates and the displayed owned balance. Wait for completion without editing the form. If it stops, discard the partial draft and reopen Transfer before retrying.

**Check each destination, quantity and batch total in Objkt and your wallet before approving.** A valid checksum does not verify ownership. Start with two addresses. The author has tested the fill workflow with over 100 recipients; this is not a transaction size guarantee.

## Updates

Both metadata URLs point to the script on main. Increment @version for each release. Private GitHub access may not carry over to background checks. If updates fail, repeat the manual upgrade above. Never embed a token or expiring download link in the script.

[Changelog](CHANGELOG.md) · [MIT license](LICENSE)
