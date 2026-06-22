<script lang="ts">
  import { cn, type WithElementRef } from '$lib/utils.js';
  import type { HTMLAttributes } from 'svelte/elements';

  let {
    class: className,
    ref = $bindable(null),
    max = 100,
    value = 0,
    ...restProps
  }: WithElementRef<HTMLAttributes<HTMLDivElement>> & {
    max?: number;
    value?: number;
  } = $props();

  const percentage = $derived(Math.min(100, Math.max(0, (value / max) * 100)));
</script>

<div
  bind:this={ref}
  class={cn('relative h-2 w-full overflow-hidden rounded-full bg-secondary', className)}
  role="progressbar"
  aria-valuemin={0}
  aria-valuemax={max}
  aria-valuenow={value}
  {...restProps}
>
  <div
    class="h-full bg-primary transition-all duration-300 ease-out"
    style="width: {percentage}%"
  ></div>
</div>
