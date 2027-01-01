import { Show } from 'solid-js'
import AppWindow from 'lucide-solid/icons/app-window'

/** Product icon: icon.png from the repository's latest release, or a plain app glyph when there is none. */
export default function AppIcon(props: { icon?: string; class?: string }) {
  return (
    <div class={`app-icon${props.class ? ' ' + props.class : ''}`}>
      <Show when={props.icon} fallback={<AppWindow />}>
        <img src={props.icon} alt="" loading="lazy" decoding="async" width="96" height="96" />
      </Show>
    </div>
  )
}
