'use client';

import { useEffect, useRef, useState } from 'react';

export function HomeLabScene() {
  const surface = useRef<HTMLDivElement>(null);
  const interact = useRef<(direction: number) => void>(() => {});
  const [scene, setScene] = useState(0);
  const [ready, setReady] = useState(false);
  const captions = ['课本、代码与 AI', '从问题到程序', '比较、验证、再改进'];

  useEffect(() => {
    const target = surface.current;
    if (!target) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');

    import('three').then((T) => {
      if (disposed) return;
      let renderer;
      try {
        renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
      } catch {
        return; // The illustration remains visible on devices without WebGL.
      }
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
      renderer.setClearColor(0x000000, 0);
      target.appendChild(renderer.domElement);
      const world = new T.Scene();
      const camera = new T.PerspectiveCamera(34, 1, 0.1, 70);
      camera.position.set(6.5, 5.5, 8.7);
      camera.lookAt(0, .65, 0);
      world.add(new T.HemisphereLight(0xeef6ff, 0x6c7199, 2.9));
      const light = new T.DirectionalLight(0xfff7db, 3.6);
      light.position.set(-2, 7, 3);
      world.add(light);
      const rim = new T.DirectionalLight(0x798fff, 2.2);
      rim.position.set(3, 2, -5);
      world.add(rim);

      const stage = new T.Group();
      world.add(stage);
      function material(color: number, roughness = .43, metalness = .04) {
        return new T.MeshStandardMaterial({ color, roughness, metalness });
      }
      const ink = material(0x292f55);
      const lavender = material(0xb7b3fc);
      const cobalt = material(0x514ce5, .32);
      const paper = material(0xfff2da, .6);
      const mint = material(0x8fe3ce, .32);
      const copper = material(0xe2a262, .3, .26);
      const film = material(0xcdd0f0);

      function box(parent: InstanceType<typeof T.Group>, mat: InstanceType<typeof T.MeshStandardMaterial>,
        width: number, height: number, depth: number, x: number, y: number, z: number) {
        const mesh = new T.Mesh(new T.BoxGeometry(width, height, depth), mat);
        mesh.position.set(x, y, z);
        parent.add(mesh);
        return mesh;
      }
      const plinth = new T.Mesh(new T.CylinderGeometry(2.65, 2.83, .26, 6), cobalt);
      plinth.rotation.y = Math.PI / 6;
      plinth.position.y = -.35;
      stage.add(plinth);
      const plinthTop = new T.Mesh(new T.CylinderGeometry(2.6, 2.66, .09, 6), lavender);
      plinthTop.rotation.y = Math.PI / 6;
      plinthTop.position.y = -.18;
      stage.add(plinthTop);

      const book = new T.Group();
      book.position.set(.2, .1, .85);
      book.rotation.y = -.21;
      stage.add(book);
      const covers = new T.Group();
      book.add(covers);
      for (const side of [-1, 1]) {
        const page = new T.Group();
        page.rotation.z = side * .13;
        covers.add(page);
        box(page, cobalt, 1.44, .10, 1.78, side * .73, .02, 0);
        box(page, paper, 1.36, .16, 1.64, side * .71, .135, -.01);
        for (let line = 0; line < 5; line++) {
          box(page, line === 0 ? cobalt : film, 1.04 - line % 3 * .17, .009, .025,
            side * .70, .221, -.46 + .16 * line);
        }
        box(page, side === 1 ? mint : lavender, .42, .012, .24, side * .76, .224, .47);
      }
      box(book, copper, .10, .08, .46, .11, .17, .88);

      const chip = new T.Group();
      chip.position.set(.42, 1.45, -.6);
      chip.rotation.set(-.08, .16, -.14);
      stage.add(chip);
      box(chip, ink, 1.22, .24, 1.22, 0, 0, 0);
      box(chip, cobalt, 1.04, .07, 1.04, 0, .15, 0);
      box(chip, mint, .56, .048, .56, 0, .22, 0);
      box(chip, ink, .34, .018, .34, 0, .25, 0);
      for (const side of [-1, 1]) {
        for (let pin = -2; pin <= 2; pin++) {
          box(chip, copper, .085, .08, .23, pin * .19, 0, side * .68);
          box(chip, copper, .23, .08, .085, side * .68, 0, pin * .19);
        }
      }

      const blocks = new T.Group();
      blocks.position.set(-1.65, .16, .19);
      stage.add(blocks);
      box(blocks, mint, .56, .56, .56, 0, .03, 0).rotation.y = .22;
      box(blocks, lavender, .4, .4, .4, -.10, .5, .02).rotation.y = .46;
      const cone = new T.Mesh(new T.ConeGeometry(.3, .55, 4), copper);
      cone.position.set(.08, 1.02, -.08);
      blocks.add(cone);

      const satellite = new T.Group();
      stage.add(satellite);
      const ring = new T.Mesh(new T.TorusGeometry(2.45, .017, 8, 96), mint);
      ring.rotation.x = Math.PI / 2.24;
      ring.position.set(0, 1.04, 0);
      stage.add(ring);
      for (const [x, y, z, mat] of [[-1.9, 1.85, -.4, lavender], [1.8, 1.72, .76, mint], [1.4, .68, -1.48, copper]] as const) {
        const dot = new T.Mesh(new T.OctahedronGeometry(.17), mat);
        dot.position.set(x, y, z);
        satellite.add(dot);
      }

      let frame = 0;
      let visible = true;
      let pointerX = 0;
      let pointerY = 0;
      let angle = -.15;
      let targetAngle = -.15;
      let selected = 0;
      const started = performance.now();
      const draw = () => renderer.render(world, camera);
      function render(time: number) {
        frame = 0;
        if (disposed || !visible) return;
        const reduced = motion.matches;
        const elapsed = (time - started) / 1000;
        const arrival = Math.min(Math.max(elapsed, 0) / 1.45, 1);
        const ease = 1 - (1 - arrival) ** 3;
        angle = reduced ? targetAngle : angle + (targetAngle - angle) * .055;
        stage.rotation.y = angle + (reduced ? 0 : pointerX * .20);
        stage.rotation.x = reduced ? 0 : pointerY * .085;
        book.position.z = reduced ? .85 : .85 + (1 - ease) * .62;
        covers.children.forEach((page, index) => {
          page.rotation.z = (index === 0 ? -1 : 1) * (.13 + (reduced ? 0 : (1 - ease) * .92));
        });
        blocks.position.y = .16 + (reduced ? 0 : (1 - ease) * .35);
        chip.position.y = 1.45 + (reduced ? 0 : Math.sin(elapsed * 1.8) * .12 + (1 - ease) * .55);
        chip.rotation.y = (reduced ? 0 : elapsed * .7) + selected * .7;
        satellite.rotation.y = reduced ? 0 : elapsed * .24;
        cone.rotation.y = reduced ? 0 : elapsed * .58;
        film.color.setHex(selected === 1 ? 0x9c8afd : 0xcdd0f0);
        mint.color.setHex(selected === 2 ? 0xb5d2fc : 0x8fe3ce);
        draw();
        if (!reduced) frame = requestAnimationFrame(render);
      }
      const schedule = () => {
        if (visible && !frame) frame = requestAnimationFrame(render);
      };
      const resize = new ResizeObserver(([entry]) => {
        const { width, height } = entry.contentRect;
        if (!width || !height) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.position.z = width / height < 1.05 ? 10.7 : 8.7;
        camera.updateProjectionMatrix();
        draw();
      });
      const visibility = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) schedule();
      });
      resize.observe(target);
      visibility.observe(target);
      const look = (event: PointerEvent) => {
        const rect = target.getBoundingClientRect();
        pointerX = (event.clientX - rect.left) / rect.width * 2 - 1;
        pointerY = (event.clientY - rect.top) / rect.height * 2 - 1;
      };
      const reset = () => { pointerX = 0; pointerY = 0; };
      interact.current = (next) => {
        selected = next;
        targetAngle = -.15 + next * Math.PI * .62;
        schedule();
      };
      target.addEventListener('pointermove', look);
      target.addEventListener('pointerleave', reset);
      motion.addEventListener('change', schedule);
      schedule();
      setReady(true);
      cleanup = () => {
        cancelAnimationFrame(frame);
        resize.disconnect();
        visibility.disconnect();
        motion.removeEventListener('change', schedule);
        target.removeEventListener('pointermove', look);
        target.removeEventListener('pointerleave', reset);
        world.traverse((object) => {
          if (object instanceof T.Mesh) object.geometry.dispose();
        });
        [ink, lavender, cobalt, paper, mint, copper, film].forEach((item) => item.dispose());
        renderer.dispose();
        renderer.domElement.remove();
      };
    }).catch(() => {});
    return () => { disposed = true; cleanup?.(); };
  }, []);

  function rotate() {
    const next = (scene + 1) % captions.length;
    setScene(next);
    interact.current(next);
  }

  return <figure className="hl-lab">
    <div className="hl-lab-grid" aria-hidden="true" />
    <span className="hl-lab-index">AI × 教育</span>
    <div className="hl-lab-surface" ref={surface} aria-hidden="true">
      {!ready && <div className="hl-lab-still"><i /><b>AI</b><span>⌘</span></div>}
    </div>
    <figcaption>
      <span aria-live="polite">{captions[scene]}</span>
      <button type="button" onClick={rotate}>转动实验台 <span aria-hidden="true">⟳</span></button>
    </figcaption>
  </figure>;
}
