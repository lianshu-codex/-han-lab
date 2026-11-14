import { CeilingDemo } from './ceiling-demo';
import { CeilingScreenshots } from './ceiling-screenshots';

const media = '/lab/ceiling';

export function CeilingShowcase() {
  return (
    <section className="lab-section ceiling-showcase" id="ceiling" aria-labelledby="ceiling-title">
      <div className="lab-section-heading">
        <h2 id="ceiling-title">作品展示</h2>
        <a className="lab-text-link" href="https://ceiling.win/">Ceiling 官网 <span aria-hidden="true">↗</span></a>
      </div>

      <div className="ceiling-feature">
        <div className="ceiling-copy">
          <h3>Ceiling</h3>
          <p className="ceiling-role">开源开发贡献者 <span>· lianshu-codex</span></p>
          <p>把 Codex、Claude、Cursor 等 AI 工具的剩余额度和重置时间放进一个 Windows 仪表盘。系统托盘和任务栏浮条可以随时查看，历史图表还能按模型和项目回看用量。</p>
          <p className="ceiling-reflection">一开始只是想把自己的 API 用量和订阅用量放在一起看。没想到后来给它做了 DeepSeek Harness（DSH）接入，就这样成了项目的开源开发贡献者。</p>
        </div>

        <figure className="ceiling-demo">
          <CeilingDemo poster={media + '/overview.webp'} video={media + '/demo.mp4'} />
          <figcaption>操作演示 · 从用量总览进入 DeepSeek Harness 明细（示例数据）</figcaption>
        </figure>
      </div>

      <CeilingScreenshots media={media} />
    </section>
  );
}
