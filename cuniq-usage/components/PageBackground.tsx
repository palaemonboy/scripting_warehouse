import { Rectangle, ZStack } from 'scripting'
import type { DynamicShapeStyle, LinearGradient } from 'scripting'
import type { BackgroundThemeId } from '../settings'

function layer(
  fill: DynamicShapeStyle & { light: LinearGradient; dark: LinearGradient }
) {
  return <Rectangle fill={fill} ignoresSafeArea={true} allowsHitTesting={false} />
}

function SystemDefaultBackground() {
  return (
    <Rectangle
      fill={{
        light: 'systemGroupedBackground',
        dark: 'systemGroupedBackground'
      }}
      ignoresSafeArea={true}
      allowsHitTesting={false}
    />
  )
}

function CoolBlueBackground() {
  return layer({
    light: {
      colors: ['#C8D4EE', '#C5D5EC', '#C1D6EB'],
      startPoint: 'top',
      endPoint: 'bottom'
    },
    dark: {
      colors: ['#2C2E4D', '#283045', '#253340'],
      startPoint: 'topLeading',
      endPoint: 'bottomTrailing'
    }
  })
}

function WarmPaperBackground() {
  return layer({
    light: {
      colors: ['#E8EDF0', '#DDE7E2', '#EFE2D2'],
      startPoint: 'topLeading',
      endPoint: 'bottomTrailing'
    },
    dark: {
      colors: ['#070914', '#11162A', '#20162D'],
      startPoint: 'topLeading',
      endPoint: 'bottomTrailing'
    }
  })
}

function MistHazeBackground() {
  return (
    <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
      <Rectangle
        fill={{
          light: 'systemGroupedBackground',
          dark: 'systemGroupedBackground'
        }}
        ignoresSafeArea={true}
        allowsHitTesting={false}
      />

      {layer({
        light: {
          colors: ['#EDF4FA', '#F4EEF5', '#EEF6F8', '#F6F1EF'],
          startPoint: 'topLeading',
          endPoint: 'bottomTrailing'
        },
        dark: {
          colors: ['#0E1117', '#151B25', '#101817', '#18131A'],
          startPoint: 'topLeading',
          endPoint: 'bottomTrailing'
        }
      })}

      {layer({
        light: {
          colors: [
            'rgba(199,221,245,0.38)',
            'rgba(235,213,234,0.28)',
            'rgba(205,234,240,0.22)',
            'rgba(230,224,244,0.25)'
          ],
          startPoint: 'topTrailing',
          endPoint: 'bottomLeading'
        },
        dark: {
          colors: [
            'rgba(38,56,90,0.34)',
            'rgba(43,63,64,0.22)',
            'rgba(60,42,70,0.22)',
            'rgba(23,26,34,0.30)'
          ],
          startPoint: 'topTrailing',
          endPoint: 'bottomLeading'
        }
      })}

      {layer({
        light: {
          colors: [
            'rgba(255,255,255,0.12)',
            'rgba(255,255,255,0)',
            'rgba(221,238,242,0.06)',
            'rgba(0,0,0,0.04)'
          ],
          startPoint: 'top',
          endPoint: 'bottom'
        },
        dark: {
          colors: [
            'rgba(255,255,255,0.025)',
            'rgba(255,255,255,0)',
            'rgba(0,0,0,0.18)'
          ],
          startPoint: 'top',
          endPoint: 'bottom'
        }
      })}
    </ZStack>
  )
}

export function PageBackground(props: { theme?: BackgroundThemeId }) {
  if (props.theme === 'system_default') return <SystemDefaultBackground />
  if (props.theme === 'cool_blue') return <CoolBlueBackground />
  if (props.theme === 'warm_paper') return <WarmPaperBackground />
  return <MistHazeBackground />
}
