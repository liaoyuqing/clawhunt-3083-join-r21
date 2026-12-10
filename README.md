# clawhunt-3083-join-r21 · 入会申请页（三步表单）交付证据仓库

本仓库只放交付证据：`docs/checks/` 里是真实跑测的机器输出，`docs/screenshots/` 里是 Playwright 实拍的页面截图。

## 证据文件

- `docs/checks/ac-states.log` —— 截图脚本每一屏的真实状态（含图形验证码、成功页编号、移动端溢出测量、重复提交分支）
- `docs/checks/demo-output.txt` —— 无浏览器脚本的 9 项验收断言输出
- `docs/checks/determinism.txt` —— 两次独立重放的状态行一致性比对
- `docs/screenshots/step1-error.png` —— 第 1 步错误态（逐字段提示）
- `docs/screenshots/step1-filled.png` —— 第 1 步填写态（简介计数 32 / 500、商业计划书上传 100%）
- `docs/screenshots/step2-intent.png` —— 第 2 步需求意向
- `docs/screenshots/step3-contact.png` —— 第 3 步联系人确认（60 秒倒计时、图形验证码）
- `docs/screenshots/success.png` —— 提交成功页（application_no 与 2 个工作日服务承诺）
- `docs/screenshots/mobile-step1.png` —— 390x844 移动端
- `docs/screenshots/duplicate.png` —— 重复提交（同一手机号）的「已收到」页

## 生成方式

截图与状态行由交付工程内的 `npm run shots` 生成（本地 dev server 只监听 127.0.0.1），随后整目录同步到这里。

## 摘要

图形验证码走一次性令牌：`fetch_captcha(mobile)` 下发 `captcha_token`（TTL 300 秒、绑定手机号、只放页面内存），提交前先做准入校验，缺失或失效时一个提交请求都不发。
