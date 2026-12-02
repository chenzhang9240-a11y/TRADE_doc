# AGENTS.md

本项目的规则**只有一份**，入口是 [CLAUDE.md](CLAUDE.md)。

- 硬约束（18 条）、关键坐标、命令、变更流程 → [CLAUDE.md](CLAUDE.md)
- 架构细节 / 功能实现 / 导出与模板 / 工程规范 / 决策记录 → [docs/guide/](docs/guide/)
- 旧版 AGENTS.md（38KB，与当时的 CLAUDE.md 重复且已滞后）→ [docs/archive/AGENTS-2026-11-legacy.md](docs/archive/AGENTS-2026-11-legacy.md)

**不要再往这个文件里写规则。** 多份入口必然互相矛盾，这也是它被收敛成指针的原因。
需要新增约定时，写进 `CLAUDE.md`（硬约束）或 `docs/guide/` 对应章节，然后在这里加一条指向即可。