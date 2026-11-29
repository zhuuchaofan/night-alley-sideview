export class ScrollCamera {
  private direction = 1;
  private heldDirection = 0;
  private heldMs = 0;
  private offset = 96;
  private targetOffset = 96;
  private startOffset = 96;
  private elapsed = 120;
  private scroll = 0;

  reset(x: number, width: number): number {
    this.direction = 1;
    this.heldDirection = 0;
    this.heldMs = 0;
    this.offset = this.targetOffset = this.startOffset = 96;
    this.elapsed = 120;
    return this.scroll = this.clamp(x + 96 - 480, width);
  }

  update(x: number, input: number, width: number, delta: number): number {
    if (input !== this.heldDirection) {
      this.heldDirection = input;
      this.heldMs = 0;
    }
    this.heldMs += delta;
    if (input && this.heldMs >= 100) this.direction = input;
    const target = !input && this.heldMs >= 180 ? 0 : this.direction * 96;
    if (target !== this.targetOffset) {
      this.targetOffset = target;
      this.startOffset = this.offset;
      this.elapsed = 0;
    }
    this.elapsed = Math.min(120, this.elapsed + delta);
    this.offset = this.startOffset + (this.targetOffset - this.startOffset) * this.elapsed / 120;
    const desired = this.clamp(x + this.offset - 480, width);
    this.scroll += (desired - this.scroll) * -Math.expm1(-delta / 80);
    return Math.round(this.scroll);
  }

  private clamp(scroll: number, width: number): number {
    return Math.max(0, Math.min(width - 960, scroll));
  }
}
