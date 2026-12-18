# Harness Pets

Reusable desktop companions and avatars for Harness Desk and other apps.

<p align="center"><img src="pets/yanqing/demos/idle-jump-idle.gif" width="192" alt="砚青盘身待机，检查完成后腾身一跃"></p>

## 砚青 · Yanqing

一条守在案头的小青龙，喜欢仔细检查，确认无误后就腾身一跃。

[动作清单](pets/yanqing/character/manifest.json) · [透明图集](pets/yanqing/character/yanqing-v2.png) · [头像与图标](pets/yanqing/icons)

[月下砚青插画](pets/yanqing/artwork/moonlit/README.md) · 山水风格的透明图和独立动态版本

[日月双境角色设定](pets/yanqing/artwork/sun-moon/README.md) · 逐日与望月的透明原稿、姿态坐标和对照页生成工具

### 使用

```sh
git clone --branch v1.0.0 --depth 1 https://github.com/hongmengchen/harness-pets.git
cd harness-pets
node verify.mjs
```

无需安装依赖。把 `pets/yanqing` 中需要的文件和署名一起复制到你的项目。Harness Desk 支持在设置中选择 `character/manifest.json` 导入角色。

每个角色独占一个 `pets/<id>/` 目录。以清单文件所在目录为基准解析 `atlas`，用 SHA256 校验原始字节。图集由 8 列、11 行组成，每帧 192 × 208 像素。行列均从 0 开始，按 `durationsMs` 逐帧播放，跳过余下的透明格。每帧在画布上的源矩形为 `[column * 192, row * 208, 192, 208]`。

| 行 | 动作 | 场景 |
|---|---|---|
| 0 | idle | 待机 |
| 1–2 | running-right / running-left | 向右或向左拖动 |
| 3 | waving | 问候 |
| 4 | jumping | 验证成功后播放一次 |
| 5 | failed | 失败 |
| 6 | waiting | 等待确认 |
| 7 | running | 专注工作 |
| 8 | review | 复核 |
| 9–10 | look | 从正上方开始顺时针，每 22.5° 一格 |

添加角色时请一并附上来源、授权、预览和校验值，保持每个版本的素材不变。图标、头像也可单独使用。

## License

- 代码采用 [MIT](LICENSE)。
- 砚青图集、图标、动画和角色设计采用 [CC BY 4.0](pets/yanqing/LICENSE.txt)。可复制、改编、再分发和商用。请保留署名、来源和许可链接，修改后注明改动。生成式 AI 辅助完成了部分美术制作。
- Credit when using the artwork, including in commercial apps. Include the license link and indicate any changes. See [ATTRIBUTION](pets/yanqing/ATTRIBUTION.md).
