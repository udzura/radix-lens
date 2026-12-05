# Radix Lens

[日本語](README.ja.md) · [Privacy policy](PRIVACY.md)

Radix Lens is a Chrome extension that shows the binary, decimal, and hexadecimal forms of an integer as soon as you select it on a web page. For 8-bit values, you can see the bit positions and change how the bits are grouped.

<img src="preview.png" alt="Selecting 0x21 on GitHub shows 00 10 0001 in binary and 33 in decimal" width="404">

## Try it in Chrome

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and select the `extension` folder in this repository.
3. Reload a GitHub page, then double-click a number or drag to select it. Try selecting `0x21` in [zeppatch’s CPU implementation](https://github.com/udzura/zeppatch/blob/4602c58fa384ecebddf22bd7b53f95c485006f08/lib/zeppatch/cpu.rb#L41).

Radix Lens is automatically enabled on `github.com`. On other web pages, click Radix Lens in Chrome’s Extensions menu to enable it on the current page. Press Esc or click × to close the popup.

## Change the bit grouping

| Button | Binary display for `0x21` | Use it to |
| --- | --- | --- |
| `4+4` | `0010 0001` | Read each hexadecimal digit |
| `2+3+3` | `00 100 001` | Read instructions with 3-bit destination and source fields |
| `2+2+4` | `00 10 0001` | Read instructions with a 2-bit register pair field |

On the Z80, opcode `0x21` is `LD HL, nn`. With `2+2+4` grouping, bits 5 and 4 form the field `10`, which selects HL. The grouping you choose also applies to the next value you select on the same page.

## Supported values and permissions

- Select one unsigned integer such as `33`, `0x21`, or `0b00_10_0001`. Numbers without a prefix are treated as decimal.
- Values up to 64 bits are supported. Leading zeros in binary and hexadecimal literals count toward the display width, which is rounded up to a multiple of 8 bits. For example, `0x0021` is displayed as 16 bits. At widths of 16 bits or more, binary digits are displayed in groups of four.
- Conversion runs locally in your browser. Radix Lens never sends the selected text or saves a history. Input fields, including password fields, and editable text are excluded.
- Outside GitHub, Radix Lens uses `activeTab` and `scripting` to run in the main frame of the current tab when you click the extension. It is unavailable on pages where Chrome restricts extensions, such as Chrome settings.

## Development

No build step or dependency installation is required. Run `node --test` from the repository root to test integer conversion.

After making changes, reload Radix Lens at `chrome://extensions`, then reload the page you’re testing on.

To use the [anime-style icon](store-assets/icons/radix-lens-anime.png) locally, copy the `extension` folder, replace `icons/radix-lens.png` in that copy with the alternate PNG, and load the copied folder in Chrome.
