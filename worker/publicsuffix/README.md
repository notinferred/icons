# Public Suffix List

This list tells a registered domain such as `bbc.co.uk` from a suffix such as `co.uk`. The build groups hostnames by it, and the Worker checks names against it.

| Field | Value |
| --- | --- |
| Source | [publicsuffix.org](https://publicsuffix.org/list/public_suffix_list.dat) |
| Version | `2026-12-08_20-45-04_UTC` |
| Commit | [`46320cb`](https://github.com/publicsuffix/list/commit/46320cb23b6d1c992705ca025e47ff1ec3e2e3a5) |
| License | [MPL-2.0](LICENSE) |
| Change | Each rule outside ASCII is written in its `xn--` form |

It is the copy [keypaste](https://github.com/notinferred/keypaste/tree/main/third_party/publicsuffix) publishes, so the app and this address agree on what a website is. To update it, copy the newer `public_suffix_list.dat` and `test_psl.txt` (kept here as `test/publicsuffix.txt`), then change the version and commit above. A name under a suffix newer than this copy gets a 404 and is not counted.
