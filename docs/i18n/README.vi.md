<!-- Built by site/build.js from site/texts/ and site/support.js. Edit those, then run: node site/build.js -->
<p align="center"><img src="../../assets/icon.svg" width="120" alt="2Cmd"></p>

<h1 align="center">2Cmd</h1>

<p align="center"><b>AI bớt đi đường vòng và không phát minh lại bánh xe: tốn ít hơn 51% thời gian, đúng hơn và an toàn hơn. Đổi chế độ ngay trên bảng trực tiếp phía trên ô nhập tin nhắn.</b></p>

<p align="center">2Cmd nghĩa là “bảng điều khiển thứ hai”. Một bảng điều khiển nữa ngay phía trên ô nhập tin nhắn.</p>

<div align="center">
<table>
  <tr>
    <td align="center"><b>−51%</b><br><sub>Thời gian</sub></td>
    <td align="center"><b>+4%</b><br><sub>Đúng và an toàn</sub></td>
    <td align="center"><b>−64%</b><br><sub>Số dòng code</sub></td>
    <td align="center"><b>−54%</b><br><sub>Token đầu ra</sub></td>
  </tr>
</table>
</div>

<p align="center"><a href="https://2cmd.dev">2cmd.dev</a></p>

<p align="center"><a href="../../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.zh-Hant.md">繁體中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a> · <a href="README.pt.md">Português</a> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a> · <a href="README.ru.md">Русский</a> · <b>Tiếng Việt</b></p>

<p align="center"><img src="../../assets/screenshot-en.png" width="800" alt="2Cmd"></p>

<h3 align="center">Dùng được với</h3>

<div align="center">
<table>
  <tr>
    <td align="center"><b>Máy tính</b></td>
    <td align="center"><a href="../../INSTALL.md#claude-code"><img src="../../assets/tools/claude-desktop.svg" width="36" height="36" alt=""><br><sub>Claude</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#codex"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="36" height="36" alt=""></picture><br><sub>Codex</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#zcode"><img src="../../assets/tools/zcode.svg" width="36" height="36" alt=""><br><sub>ZCode</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#deepseek-harness-dsh"><img src="../../assets/tools/dsh.svg" width="36" height="36" alt=""><br><sub>DeepSeek Harness</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#antigravity"><img src="../../assets/tools/antigravity.svg" width="36" height="36" alt=""><br><sub>Antigravity</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#workbuddy"><img src="../../assets/tools/workbuddy.svg" width="36" height="36" alt=""><br><sub>WorkBuddy</sub></a></td>
  </tr>
  <tr>
    <td align="center"><b>ADE</b></td>
    <td align="center"><a href="../../INSTALL.md#orca"><img src="../../assets/tools/orca.svg" width="36" height="36" alt=""><br><sub>Orca</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#t3-code"><img src="../../assets/tools/t3.svg" width="36" height="36" alt=""><br><sub>T3 Code</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#paseo"><img src="../../assets/tools/paseo.svg" width="36" height="36" alt=""><br><sub>Paseo</sub></a></td>
  </tr>
  <tr>
    <td align="center"><b>CLI</b></td>
    <td align="center"><a href="../../INSTALL.md#claude-code"><img src="../../assets/tools/claude-code.svg" width="36" height="36" alt=""><br><sub>Claude Code</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#codex"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="36" height="36" alt=""></picture><br><sub>Codex CLI</sub></a></td>
    <td align="center"><a href="../../INSTALL.md" title="Copilot CLI, Gemini CLI, OpenCode, Cursor, Kimi Code">…</a></td>
  </tr>
</table>
<sub><a href="../../INSTALL.md">Hơn 20 công cụ khác →</a></sub>
</div>

2Cmd là plugin miễn phí, mã nguồn mở cho Claude Code, Codex, ZCode, DeepSeek Harness và hơn 20 công cụ lập trình AI. AI bớt đi đường vòng và không phát minh lại bánh xe: tốn ít hơn 51% thời gian, vượt qua mọi bài kiểm tra ẩn, và đổi chế độ ngay trên bảng trực tiếp phía trên ô nhập tin nhắn.

## Cài đặt

**Claude Code** <sub>gửi hai lệnh riêng</sub>

```
/plugin marketplace add 2cmddev/2Cmd
/plugin install 2cmd@2cmd
```

**Codex**

```
codex plugin marketplace add 2cmddev/2Cmd
codex plugin add 2cmd@2cmd
```

[Hướng dẫn cài đặt chi tiết →](../../INSTALL.md)

## Năm chế độ

| Chế độ | Lệnh | Làm gì |
|---|---|---|
| **Góp ý sau** | `/2cmd hindsight` | AI làm xong rồi mới góp ý |
| **Tái sử dụng** (mặc định) | `/2cmd reuse` | Ưu tiên dùng lại, chỉ viết mới khi cần |
| **Phản biện** | `/2cmd pushback` | Chỉ ra phần thừa, rồi như Tái sử dụng |
| **Tham khảo** | `/2cmd scout` | Chọn ý tưởng bên ngoài (cần tìm kiếm web) |
| **Bản mẫu** | `/2cmd hifi` | Cho xem bản thiết kế hoàn chỉnh trước khi code |

`/2cmd off` tắt · `/2cmd-review` duyệt thay đổi; thêm fix, commit hoặc push để làm tiếp (các nút Sửa · Commit · Push trên bảng đưa chúng vào ô nhập) · `/2cmd-audit` duyệt toàn bộ dự án

## Một ví dụ

> Add a date picker component to the frontend.

| Không plugin | 2Cmd |
|---|---|
| 6 tệp, 569 dòng: tự vẽ lịch, thêm popover và một thư viện phụ thuộc mới | **1 tệp, 10 dòng: dùng `Input` có sẵn của dự án và ô chọn ngày của trình duyệt** |

[Thêm ví dụ →](../../docs/showcase.md)

## Công cụ hỗ trợ

Công cụ có bảng điều khiển hiện nó phía trên ô nhập; các công cụ khác có năm chế độ và lệnh duyệt code.

| Công cụ | Thêm | Dùng | Hỗ trợ |
|---|---|---|---|
| <img src="../../assets/tools/claude-desktop.svg" width="20" height="20" alt="">&nbsp;[Claude](../../INSTALL.md#claude-code)&nbsp;<sub>Máy tính</sub> | `/plugin install` | Bảng · /2cmd | Bảng nâng cao |
| <img src="../../assets/tools/claude-code.svg" width="20" height="20" alt="">&nbsp;[Claude&nbsp;Code](../../INSTALL.md#claude-code)&nbsp;<sub>CLI</sub> | `/plugin install` | Bảng · /2cmd | Bảng nâng cao |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex](../../INSTALL.md#codex)&nbsp;<sub>Máy tính</sub> | `codex plugin add` | /2cmd · bảng nâng cao | Bảng nâng cao |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex&nbsp;CLI](../../INSTALL.md#codex)&nbsp;<sub>CLI</sub> | `codex plugin add` | /2cmd · bảng nâng cao | Bảng nâng cao |
| <img src="../../assets/tools/zcode.svg" width="20" height="20" alt="">&nbsp;[ZCode](../../INSTALL.md#zcode)&nbsp;<sub>Máy tính</sub> | Plugin → Thêm marketplace | /2cmd · bảng nâng cao | Bảng nâng cao |
| <img src="../../assets/tools/dsh.svg" width="20" height="20" alt="">&nbsp;[DeepSeek&nbsp;Harness](../../INSTALL.md#deepseek-harness-dsh)&nbsp;<sub>Máy tính</sub> | `dsh plugin add` | Bảng · /2cmd | Bảng nâng cao |
| <img src="../../assets/tools/orca.svg" width="20" height="20" alt="">&nbsp;[Orca](../../INSTALL.md#orca)&nbsp;<sub>ADE</sub> | Clone repo rồi chạy trình khởi chạy | /2cmd · bảng nâng cao | Bảng nâng cao |
| <img src="../../assets/tools/t3.svg" width="20" height="20" alt="">&nbsp;[T3&nbsp;Code](../../INSTALL.md#t3-code)&nbsp;<sub>ADE</sub> | Clone repo rồi chạy trình khởi chạy | /2cmd · bảng nâng cao | Bảng nâng cao |
| <img src="../../assets/tools/paseo.svg" width="20" height="20" alt="">&nbsp;[Paseo](../../INSTALL.md#paseo)&nbsp;<sub>ADE</sub> | `paseo plugin install` | Bảng · /2cmd | Bảng nâng cao |
| <img src="../../assets/tools/antigravity.svg" width="20" height="20" alt="">&nbsp;[Antigravity](../../INSTALL.md#antigravity)&nbsp;<sub>Máy tính</sub> | `agy plugin install` | /2cmd · bảng nâng cao | Bảng nâng cao |
| <img src="../../assets/tools/workbuddy.svg" width="20" height="20" alt="">&nbsp;[WorkBuddy](../../INSTALL.md#workbuddy)&nbsp;<sub>Máy tính</sub> | Kỹ năng → Bộ → + | /2cmd · bảng nâng cao | Bảng nâng cao |
| <img src="../../assets/tools/copilot.svg" width="20" height="20" alt=""> <img src="../../assets/tools/gemini.svg" width="20" height="20" alt=""> <img src="../../assets/tools/opencode.svg" width="20" height="20" alt=""> <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/cursor-dark.svg"><img src="../../assets/tools/cursor.svg" width="20" height="20" alt=""></picture> <img src="../../assets/tools/kimi.svg" width="20" height="20" alt="">&nbsp;[Hơn 20 công cụ khác](../../INSTALL.md)<br><sub>Copilot CLI, Gemini CLI, OpenCode, Cursor, Kimi Code và các công cụ khác</sub> | Mỗi công cụ một cách: xem hướng dẫn cài đặt | /2cmd | Hỗ trợ lệnh |

[Hướng dẫn cài đặt chi tiết →](../../INSTALL.md)

## Đo thực tế

| Chỉ số | 2Cmd so với không cài plugin |
|---|--:|
| Thời gian | **−51%** |
| Đúng và an toàn | **+4%** |
| Số dòng code | **−64%** |
| Token đầu ra | **−54%** |
| Chi phí | **−32%** |

Cùng mô hình, 44 tác vụ, so với không cài plugin. Kiểm tra ẩn: 2Cmd đạt hết trong cả ba lần chạy; không plugin đạt 96%, 100% và 96%. [Xem chi tiết →](../../docs/showcase.md)

## Lời cảm ơn

2Cmd bắt đầu từ bản [Ponytail](https://github.com/DietrichGebert/ponytail) chúng tôi tự tinh chỉnh để dùng. Sau nhiều thay đổi sâu, hỗ trợ thêm ứng dụng máy tính, thêm ngôn ngữ và quy trình tốt hơn, nó trở thành thương hiệu riêng. Cảm ơn tác giả! Ponytail là tác phẩm của DietrichGebert theo giấy phép MIT; thông báo bản quyền gốc được giữ trong [LICENSE](../../LICENSE).

[MIT](../../LICENSE)
