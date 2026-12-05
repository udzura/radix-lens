# Radix Lens Privacy Policy

Last updated December 5, 2026.

Radix Lens is a Chrome extension that shows the binary, decimal, and hexadecimal forms of an integer selected on a web page. All processing takes place locally in Chrome.

## What Radix Lens processes

- **Selected text and its position.** On a page where Radix Lens is enabled, it reads the selected text to check whether it represents an unsigned integer. For a supported value, it uses the selection's position to display the result nearby.
- **Current tab URL.** When you click the extension icon, Radix Lens checks whether the current tab's URL uses HTTP or HTTPS so it can enable the extension on that page.

Radix Lens skips input fields, including password fields, and editable text. It can read selected text in read-only code viewers.

## Permissions

- **Access to github.com** enables Radix Lens automatically on GitHub pages.
- **`activeTab`** grants temporary access to the current tab when you click the extension icon.
- **`scripting`** loads the bundled scripts into the main frame of that tab so you can select and convert an integer there.

## Storage and sharing

Radix Lens keeps no persistent record of selections, results, or tab URLs. The extension sends no data over the network, shares no data with the developer or third parties, and includes no analytics or tracking.

Radix Lens uses data from web pages and Chrome APIs only for the functions described above and follows the [Chrome Web Store Limited Use requirements](https://developer.chrome.com/docs/webstore/program-policies/limited-use).

## Contact

For privacy questions, use the [Radix Lens issue tracker](https://github.com/udzura/radix-lens/issues).
