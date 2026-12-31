# create-bubbles

## 0.1.46

### Patch Changes

- [`e735734`](https://github.com/bubblesplant/bubblesjs/commit/e7357341f244b9022bf3719319dcaa3f1432a66d) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 更新脚手架模板的兼容依赖，将使用 Vite+ 的模板升级到 1.12.0。Nuxt 模板的 @antdv-next/cssinjs 更新到 1.3.0，Shadcn 模板的 @fontsource-variable/geist 更新到 6.0.1。Vue AI Chart 和 Vue Annotation 升级 @flatten-js/interval-tree 至 2.1.1，Vue AI Chart 同时升级 Element Plus 至 2.14.10。

## 0.1.45

### Patch Changes

- [`874cb29`](https://github.com/bubblesplant/bubblesjs/commit/874cb290cd864825acbc49b7117bce9500e73f7c) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 升级脚手架模板的兼容依赖，将本次更新的 Vite+ 模板升级到 1.10.0，并将 Vue AI Chart 和 Vue Annotation 的 es-toolkit 依赖升级到 1.54.0。

## 0.1.44

### Patch Changes

- [`71ec128`](https://github.com/bubblesplant/bubblesjs/commit/71ec12876c4a9c66094144254bb2f437b879b5a5) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 新增 Nuxt 4 + Vite+ + Antfu ESLint 模板。脚手架提供 `vp-nuxt-eslint` 选项并使用 Nuxt 官方主题色，模板内置支持 SSR 的 Alova 请求工具、按需导入的 Antdv Next，以及运行 ESLint 的 Vite+ pre-commit 钩子。

## 0.1.43

### Patch Changes

- [`b244da1`](https://github.com/bubblesplant/bubblesjs/commit/b244da1ef3eba8ad88d1c08a8bc432b4cd821ee6) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 更新项目模板的环境变量忽略规则，仅忽略 `.env.local` 和 `.env.*.local`，以便将项目共享的 `.env` 和环境配置纳入版本管理。

## 0.1.42

### Patch Changes

- [`919d32f`](https://github.com/bubblesplant/bubblesjs/commit/919d32faed7edd945838bb595c77fb5750512303) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 更新脚手架模板和命令行工具的兼容依赖。Vite+ 模板升级到 1.9.0，并同步更新 Vite 核心和锁文件。移除已停用的 NestJS Rspack 模板目录。

## 0.1.41

### Patch Changes

- [`2852776`](https://github.com/bubblesplant/bubblesjs/commit/2852776d41c4f373c66907535be0e34ef06f7f5b) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 升级脚手架、模板和 AI 图表组件的兼容依赖，同步已有 pnpm 锁文件。Vite+ 升至 1.8.0，配套 Vite 核心与 Vitest 分别使用 8.3.8001 和 5.1.1。两个 Vue 模板保留供应链策略允许的 Vite+ 1.6.0，并升级其它兼容依赖。Vapor 模板沿用 Vue 3.6 RC 通道并升级至 rc.17。

## 0.1.40

### Patch Changes

- [`b3eb07d`](https://github.com/bubblesplant/bubblesjs/commit/b3eb07d2547b38b9b18dfc687a1bfdd689a80be6) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 发版测试

## 0.1.39

### Patch Changes

- [`f8d932e`](https://github.com/bubblesplant/bubblesjs/commit/f8d932e3898a524df3d20134a242b6d950084632) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 升级脚手架、模板和 Vue 组件库的兼容依赖，包含 Vite+ 1.7.0、配套 Vite 核心 `@voidzero-dev/vite-plus-core@8.3.8000`、UnoCSS 66.13.0、Vue 3.5.46、Playwright 1.65.1、Taro 4.3.3 和 Video.js 10.6.0，并同步已有 pnpm 锁文件。Vapor 模板沿用 Vue 3.6 RC 通道，升级至 rc.16。
  
  两个 Vue 模板因供应链策略拒绝 Vite+ 1.7.0 新增的 `tsrs` 传递依赖，保留 Vite+ 1.6.0 和与其配套的 Oxlint 1.93，其余兼容依赖照常更新。保留 Vite+ 补丁移除状态和 Taro mini-ci 补丁；Vitest 浏览器套件与 Vite+ 内置的 5.1.0 对齐。

## 0.1.38

### Patch Changes

- [`00cd1cb`](https://github.com/bubblesplant/bubblesjs/commit/00cd1cb2f7a926a1201c0d103250d826f2b88ee0) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 升级脚手架、全部模板和 Vue 组件库的兼容依赖，统一 Vite+ 与配套 Vite 核心为 1.6.0，并同步 pnpm 锁文件。Vite+ 补丁保持移除，保留 TypeScript、Taro 和 UnoCSS 的现有兼容版本系列。

## 0.1.37

### Patch Changes

- [`40013d8`](https://github.com/bubblesplant/bubblesjs/commit/40013d873fd161ff7c65beb5e9886779482b0ad3) Thanks [@bubblesplant](https://github.com/bubblesplant)! - vue 模板eslint oxlint 冲突

## 0.1.36

### Patch Changes

- [`ab08ddf`](https://github.com/bubblesplant/bubblesjs/commit/ab08ddf91a32aa350d02d0980936568022e0bb07) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 升级各项目模板的兼容依赖，将 Vite+ 与配套 Vite 核心统一至 1.5.0，同步锁文件并适配 Taro mini-ci 补丁。

## 0.1.35

### Patch Changes

- [#73](https://github.com/bubblesplant/bubblesjs/pull/73) [`43d75b6`](https://github.com/bubblesplant/bubblesjs/commit/43d75b604dde98123909a8b31d69fe688c6651d7) Thanks [@github-actions](https://github.com/apps/github-actions)! - 升级vue模板依赖

- [`85d0a59`](https://github.com/bubblesplant/bubblesjs/commit/85d0a59cb4acb99642d93c0bbd8a0c89d72521c1) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 升级依赖

## 0.1.34

### Patch Changes

- [`aaec301`](https://github.com/bubblesplant/bubblesjs/commit/aaec3019855101452d0a88ff78745973aa5024c5) Thanks [@bubblesplant](https://github.com/bubblesplant)! - vite plus 升级

## 0.1.33

### Patch Changes

- [`539bfa9`](https://github.com/bubblesplant/bubblesjs/commit/539bfa9f26935e97852aee7c19b15c449fdf62fd) Thanks [@bubblesplant](https://github.com/bubblesplant)! - cicd 升级 发版测试

## 0.1.32

### Patch Changes

- [`d4139bf`](https://github.com/bubblesplant/bubblesjs/commit/d4139bf9f80db7547e3c92f8947e642752c05c34) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 增加 es-toolkit 作为工具包 升级依赖

## 0.1.31

### Patch Changes

- [`e219e24`](https://github.com/bubblesplant/bubblesjs/commit/e219e248bae53c7b59faf6227149840bd0b46519) Thanks [@bubblesplant](https://github.com/bubblesplant)! - vp-vue 模板 更新

## 0.1.30

### Patch Changes

- [`5e781b7`](https://github.com/bubblesplant/bubblesjs/commit/5e781b7ddb1f9f286df7a8a3e7dd61b2c12dc462) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 修改 radashi loadsh-es 到 es-toolkit

## 0.1.30

### Patch Changes

- [`7fe4169`](https://github.com/bubblesplant/bubblesjs/commit/7fe4169320437cb9060db0ad193be52f5ef11568) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 模板规范化

## 0.1.29

### Patch Changes

- [`8a7ae24`](https://github.com/bubblesplant/bubblesjs/commit/8a7ae24d5fb3e958412699677c6069ea92612530) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 升级依赖

## 0.1.28

### Patch Changes

- [`4b1fcaa`](https://github.com/bubblesplant/bubblesjs/commit/4b1fcaad8892b5ca7f6065b70827909a7d0e58b1) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 增加多仓项目升级template-vp-react依赖版本

## 0.1.27

### Patch Changes

- [`40bc837`](https://github.com/bubblesplant/bubblesjs/commit/40bc8379934f242ad2122efd9e2b1590d6befd90) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 升级 vue-vapor 依赖

## 0.1.26

### Patch Changes

- [#63](https://github.com/bubblesplant/bubblesjs/pull/63) [`38d4274`](https://github.com/bubblesplant/bubblesjs/commit/38d4274d9195737bd070717e8c8bb50084742989) Thanks [@github-actions](https://github.com/apps/github-actions)! - 模板依赖升级

- [`169c585`](https://github.com/bubblesplant/bubblesjs/commit/169c585e26e63e3d0c86f834732a93ba7d1696ff) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 给 react 模板增加 svg 的使用 和 agents.md

## 0.1.25

### Patch Changes

- [`9141a1e`](https://github.com/bubblesplant/bubblesjs/commit/9141a1e8f1d8020c0b9260fa692b4e4f4a1a4fa7) Thanks [@bubblesplant](https://github.com/bubblesplant)! - create-bubbles 采用 vite-plus 打包

## 0.1.24

### Patch Changes

- [`80b2bdf`](https://github.com/bubblesplant/bubblesjs/commit/80b2bdf6fb7744a84914c83abb14c77a545155dc) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 升级changset

## 0.1.23

### Patch Changes

- [`9ae8d2c`](https://github.com/bubblesplant/bubblesjs/commit/9ae8d2c4d4832b45fae4bfd547d9b2691a807a94) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 新增 `vp-vue-eslint-vapor` 模板并补充中英文使用文档。

## 0.1.22

### Patch Changes

- [`045c9a7`](https://github.com/bubblesplant/bubblesjs/commit/045c9a7e7811cef12ca372c034a68a9c66fc356f) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 升级 vue vp 依赖

## 0.1.21

### Patch Changes

- [`5d3c6d4`](https://github.com/bubblesplant/bubblesjs/commit/5d3c6d4a0562ed638e9435b40175acb7483cc4e7) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 修改tsdown vitest vite vue 为catelog 依赖统一管理

## 0.1.20

### Patch Changes

- [`6bc9665`](https://github.com/bubblesplant/bubblesjs/commit/6bc9665bee8128a16170f21c238965203a13872b) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 替换构建工具为tsdown并调整配置

## 0.1.19

### Patch Changes

- [`a4a5015`](https://github.com/bubblesplant/bubblesjs/commit/a4a50158b10fd008d57f848695313cad6964ed3c) Thanks [@bubblesplant](https://github.com/bubblesplant)! - create bubbles bug

## 0.1.18

### Patch Changes

- [`2d2b904`](https://github.com/bubblesplant/bubblesjs/commit/2d2b904221f4d45070f35db7f4c773920f4a6e36) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 更改request 和 所有模板的 请求器

## 0.1.17

### Patch Changes

- [`e5ad5e0`](https://github.com/bubblesplant/bubblesjs/commit/e5ad5e03ea8ca1c402f87b5a78965cc751e65010) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 增加taro-react 模块

## 0.1.16

### Patch Changes

- [`d8cb867`](https://github.com/bubblesplant/bubblesjs/commit/d8cb86787671f3ea04c278ab534fe8ea0b43a69f) Thanks [@bubblesplant](https://github.com/bubblesplant)! - utils tsconfig 解析错误

## 0.1.15

### Patch Changes

- [`1430f93`](https://github.com/bubblesplant/bubblesjs/commit/1430f93f16333d355fd2fefbea9dd91d348ae2b2) Thanks [@bubblesplant](https://github.com/bubblesplant)! - utils request creat-bubbles 优化更新

## 0.1.14

### Patch Changes

- [`68b4429`](https://github.com/bubblesplant/bubblesjs/commit/68b4429ed17379f6c34484ca8375516666743e7d) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 更新 create-bubbles 模板依赖 utilsrequest

- [#49](https://github.com/bubblesplant/bubblesjs/pull/49) [`1564b58`](https://github.com/bubblesplant/bubblesjs/commit/1564b58aa034410b77ab77c53250d0f1ad2383cd) Thanks [@github-actions](https://github.com/apps/github-actions)! - template 依赖更新

- [#49](https://github.com/bubblesplant/bubblesjs/pull/49) [`02c1de8`](https://github.com/bubblesplant/bubblesjs/commit/02c1de8ff0184a0bea4ca829035fd10f4e113df3) Thanks [@github-actions](https://github.com/apps/github-actions)! - 更新 vp-react 依赖

## 0.1.13

### Patch Changes

- [`378c19b`](https://github.com/435012357/bubblesjs/commit/378c19b5d4f3210d758560073dafe43c887ee03d) Thanks [@435012357](https://github.com/435012357)! - 增加模板 vp-react-shadcn

## 0.1.12

### Patch Changes

- [#47](https://github.com/435012357/bubblesjs/pull/47) [`26619b7`](https://github.com/435012357/bubblesjs/commit/26619b76521118b619c5f3370bfd2b0b0a1279d9) Thanks [@github-actions](https://github.com/apps/github-actions)! - 模板升级

- [`06254e4`](https://github.com/435012357/bubblesjs/commit/06254e4e63c100ca2c2b1beb4519b1f101338281) Thanks [@435012357](https://github.com/435012357)! - 模板升级

## 0.1.11

### Patch Changes

- [`47af019`](https://github.com/435012357/bubblesjs/commit/47af0190deb47616cbed6a3f8e19942ca66c193f) Thanks [@435012357](https://github.com/435012357)! - 更正版本

## 0.1.12

### Patch Changes

- [#45](https://github.com/435012357/bubblesjs/pull/45) [`9c0a2a1`](https://github.com/435012357/bubblesjs/commit/9c0a2a1d0858308f2f1fa24c7f4a8ded59089835) Thanks [@github-actions](https://github.com/apps/github-actions)! - 增加模板 vp-react

## 0.1.11

### Patch Changes

- [#44](https://github.com/435012357/bubblesjs/pull/44) [`5324ddd`](https://github.com/435012357/bubblesjs/commit/5324dddc1fadbf1ba6c54b82ad83b4459c0e6c2e) Thanks [@github-actions](https://github.com/apps/github-actions)! - fix(create-bubbles): 解决nextjs 模板 客户端组件 unocss 无法更新的问题

- [`9bc36e4`](https://github.com/435012357/bubblesjs/commit/9bc36e4fd04e2b5dea26a1fd6a09700daf0f6c17) Thanks [@435012357](https://github.com/435012357)! - fix(create-bubbles): nextjs unocss rsc 的生效

## 0.1.10

### Patch Changes

- [`6416695`](https://github.com/435012357/bubblesjs/commit/6416695cdbc0c508ddf3a7c22e7da4d73e534a30) Thanks [@435012357](https://github.com/435012357)! - fix: 增加nextsjs 模板

## 0.1.9

### Patch Changes

- [`6d4f86b`](https://github.com/435012357/bubblesjs/commit/6d4f86bea6cb888b8ff78fc28531dad1edce08b9) Thanks [@435012357](https://github.com/435012357)! - 更新template-taro-vue-eslint小程序模板 主题设置

- [#42](https://github.com/435012357/bubblesjs/pull/42) [`8314e8a`](https://github.com/435012357/bubblesjs/commit/8314e8a97f61714377a4421c6684d0aed117d67c) Thanks [@github-actions](https://github.com/apps/github-actions)! - 增加开发环境proxy

## 0.1.8

### Patch Changes

- [`2de5e0d`](https://github.com/435012357/bubblesjs/commit/2de5e0d12dd52734db17c8bf3babc19ea5161253) Thanks [@435012357](https://github.com/435012357)! - 增加taro-vue-eslint 模板

## 0.1.7

### Patch Changes

- [`3082421`](https://github.com/435012357/bubblesjs/commit/3082421c0ef7c18d1dee7ee4889f6756e6112788) Thanks [@435012357](https://github.com/435012357)! - fix: tsdown 默认打包为mjs fixedExtension

## 0.1.6

### Patch Changes

- [`cfd122f`](https://github.com/435012357/bubblesjs/commit/cfd122f4824aa54e6c82ba4af04e88922d2b3e62) Thanks [@435012357](https://github.com/435012357)! - build: 更新 tdown 依赖至 v0.18.3

## 0.1.5

### Patch Changes

- [`9869429`](https://github.com/435012357/bubblesjs/commit/9869429d357961b56c8ef3e7d0ce7b3887353465) Thanks [@435012357](https://github.com/435012357)! - 升级模板

## 0.1.4

### Patch Changes

- [#34](https://github.com/435012357/bubblesjs/pull/34) [`9c8b14d`](https://github.com/435012357/bubblesjs/commit/9c8b14d553a2d41cd05745a556a733eca37f810a) Thanks [@github-actions](https://github.com/apps/github-actions)! - 更新 vue-eslint 模板 增加 biomejs 配置

## 0.1.3

### Patch Changes

- [`80d22ee`](https://github.com/435012357/bubblesjs/commit/80d22ee053506a521db9b29b160d1d769025752d) Thanks [@435012357](https://github.com/435012357)! - add template - vue-eslint vue-biome

## 0.1.2

### Patch Changes

- [`5fee246`](https://github.com/435012357/bubblesjs/commit/5fee246e1638d1c02d41830600ec650e2adda484) Thanks [@435012357](https://github.com/435012357)! - react 模板升级依赖 和重构biomejs import

## 0.1.1

### Patch Changes

- [`d2aa94e`](https://github.com/435012357/bubblesjs/commit/d2aa94e50e52e5227fbd9c1d485021bdc8a204c8) Thanks [@435012357](https://github.com/435012357)! - 模板升级 添加reqeust包 和 utils 包更新

## 0.1.0

### Minor Changes

- [`fbf3eb4`](https://github.com/435012357/bubblesjs/commit/fbf3eb45fb73cdc604aa193c70f0e6f5096c31d2) Thanks [@435012357](https://github.com/435012357)! - use tsdown build

## 0.0.23

### Patch Changes

- [`1f702c6`](https://github.com/435012357/bubblesjs/commit/1f702c6051e2f7957348441eb407e7318089cd90) Thanks [@435012357](https://github.com/435012357)! - 改用tsdown进行构建

## 0.0.22

### Patch Changes

- [`7f2e2b2`](https://github.com/435012357/bubblesjs/commit/7f2e2b2148aa67e6c27d9b2f5d7007a2f2ded9c8) Thanks [@435012357](https://github.com/435012357)! - fix: 删除源

## 0.0.21

### Patch Changes

- [`0f7e007`](https://github.com/435012357/bubblesjs/commit/0f7e007d1b410a5a418d4410935d6bc6fbc14557) Thanks [@435012357](https://github.com/435012357)! - feat: 升级模板版本

## 0.0.20

### Patch Changes

- [`29fd4e6`](https://github.com/435012357/bubblesjs/commit/29fd4e618366b274a43dbf1d0c3d28b4f92bbac0) Thanks [@435012357](https://github.com/435012357)! - feat: template add template-vue-rolldown-oxlint

## 0.0.19

### Patch Changes

- [`c617a45`](https://github.com/435012357/bubblesjs/commit/c617a454f42cc4f5c14cafa814107f60e4d04004) Thanks [@435012357](https://github.com/435012357)! - feat: upgrade rsbuild 1.3.20

## 0.0.18

### Patch Changes

- [`f87ab87`](https://github.com/435012357/bubblesjs/commit/f87ab877e17b9208a10addbefadd6b75ab6e3b2d) Thanks [@435012357](https://github.com/435012357)! - 修复react 模板

## 0.0.17

### Patch Changes

- [`eb53690`](https://github.com/435012357/bubblesjs/commit/eb536903c23753d7d6e4890d86b7884097bc64de) Thanks [@435012357](https://github.com/435012357)! - 修改react 模板

## 0.0.16

### Patch Changes

- [`a179eda`](https://github.com/435012357/bubblesjs/commit/a179eda39b38de4c0da270f4d8d7e95abcf0a556) Thanks [@435012357](https://github.com/435012357)! - create bubbles 自动发布问题

## 0.0.15

### Patch Changes

- [`7d5c5a2`](https://github.com/435012357/bubblesjs/commit/7d5c5a22d3bf1f83a88770b7833f623cd5907b7a) Thanks [@435012357](https://github.com/435012357)! - 更新react 模板

## 0.0.14

### Patch Changes

- [`95af7c3`](https://github.com/435012357/bubblesjs/commit/95af7c3003851a1d6f20eb92b0136f2d8fc4b8cf) Thanks [@435012357](https://github.com/435012357)! - 修改vue 模板

## 0.0.13

### Patch Changes

- [`643b2b8`](https://github.com/435012357/bubblesjs/commit/643b2b8b559dafa5f88190f27dbef8bb93771c6a) Thanks [@435012357](https://github.com/435012357)! - fix: create-bubbles

- [#16](https://github.com/435012357/bubblesjs/pull/16) [`efc00f7`](https://github.com/435012357/bubblesjs/commit/efc00f703b9f05053e324fbfda9692f7f43d827d) Thanks [@github-actions](https://github.com/apps/github-actions)! - vue模板增加lefthook

## 0.0.12

### Patch Changes

- [`8dbcfee`](https://github.com/435012357/bubblesjs/commit/8dbcfeee5ce4cb7a9f566dc2635d0b42c7dc02ac) Thanks [@435012357](https://github.com/435012357)! - private true

## 0.0.11

### Patch Changes

- [`33a7b8f`](https://github.com/435012357/bubblesjs/commit/33a7b8ff1b69b0c290a035f0482a759e4bee278d) Thanks [@435012357](https://github.com/435012357)! - 修改 lock 文件

- [`eee435b`](https://github.com/435012357/bubblesjs/commit/eee435b77dd8b37fb3db9b1ba1618ed997d6deff) Thanks [@435012357](https://github.com/435012357)! - 修改 npmrc

## 0.0.10

### Patch Changes

- [`34238c8`](https://github.com/435012357/bubblesjs/commit/34238c8334f904b855f5983f2e034d9deeda6316) Thanks [@435012357](https://github.com/435012357)! - vue 模板更新

## 0.0.9

### Patch Changes

- vue 模板更新

## 0.0.8

### Patch Changes

- [`14da278`](https://github.com/435012357/bubblesjs/commit/14da278d1859e3a92ee52f4ae177d7ff3f8fb3ef) Thanks [@435012357](https://github.com/435012357)! - vue 模板更改

## 0.0.7

### Patch Changes

- [`b206d67`](https://github.com/435012357/bubblesjs/commit/b206d6773c07356ff210671acd81697855274649) Thanks [@435012357](https://github.com/435012357)! - 模板更新rsbuild1.3.1

## 0.0.6

### Patch Changes

- [`8c132c3`](https://github.com/435012357/bubblesjs/commit/8c132c3f3fd4fc6e27fb83aea7d56902ae6c25d9) Thanks [@435012357](https://github.com/435012357)! - 更改vue 模板

## 0.0.5

### Patch Changes

- [`dc9aa41`](https://github.com/435012357/bubblesjs/commit/dc9aa41cccf9118a3fe7a2ea2c29498aec90bde2) Thanks [@435012357](https://github.com/435012357)! - 更新vue rsbuild 模板

## 0.0.4

### Patch Changes

- [`9111585`](https://github.com/435012357/bubblesjs/commit/911158564827fd4b52c415ba4c117497e436508f) Thanks [@435012357](https://github.com/435012357)! - 自动发布测试

## 0.0.3

### Patch Changes

- [`e8014d8`](https://github.com/435012357/bubblesjs/commit/e8014d8ee6723ba4e6daabd2e2ec2231423123ba) Thanks [@435012357](https://github.com/435012357)! - 重新发包

- [`2feabdc`](https://github.com/435012357/bubblesjs/commit/2feabdc13232cc0eb0a66a3609f2ed28e8d378b6) Thanks [@435012357](https://github.com/435012357)! - 手动发布

## 0.0.2

### Patch Changes

- [`3226a23`](https://github.com/435012357/bubblesjs/commit/3226a2347421b35fe9665abda0f65da141834204) Thanks [@435012357](https://github.com/435012357)! - 增加template-vue-rsbuild 模板
