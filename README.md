# Objkt Bulk Transfer Paste

Paste a column of Tezos addresses into the [Objkt](https://objkt.com) NFT transfer dialog "Recipients" field to prepare a bulk transfer of **one edition per recipient**. The script fills the form only. It never clicks Transfer tokens or signs a transaction.

## Install or upgrade

1. Install [Tampermonkey](https://www.tampermonkey.net/) and enable userscripts in your browser.
2. Open [Objkt-Bulk-Transfer-Paste.user.js](Objkt-Bulk-Transfer-Paste.user.js) and copy the raw file contents.
3. In Tampermonkey, edit the existing **Objkt Bulk Paste** script or create one if absent. Replace the entire editor contents, save and refresh Objkt. Keep only one copy enabled.

## Use

Open a NFT Transfer dialog and paste two or more raw addresses into the first empty Recipient field. Use one per line, or separate with commas, semicolons or whitespace. No headers, amounts or .tez names. Single-address pastes are unchanged.

The script checks tz1–tz4 and KT1 address checksums, duplicates and the displayed owned balance. Wait for completion without editing the form. If it stops, discard the partial draft and reopen Transfer before retrying.

**Check each destination, quantity and batch total in Objkt and your wallet before approving.** A valid checksum does not verify ownership. 

## Updates

**Upgrading from 1.1.0 or earlier?** Follow the steps above once to replace the old update links. The script still appears as **Objkt Bulk Paste** in Tampermonkey.

With automatic updates enabled, Tampermonkey checks GitHub for newer versions of the script and downloads them when available.

[Changelog](CHANGELOG.md) · [MIT license](LICENSE)
