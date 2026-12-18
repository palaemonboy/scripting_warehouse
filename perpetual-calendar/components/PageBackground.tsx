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
      colors: ['#F7F2EC', '#F4EAE2', '#EFE5DC'],
      startPoint: 'topLeading',
      endPoint: 'bottomTrailing'
    },
    dark: {
      colors: ['#141010', '#1B1412', '#17151C'],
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
          colors: ['#F6EFEF', '#F3EFF8', '#EDF5F9', '#F8F2EC'],
          startPoint: 'topLeading',
          endPoint: 'bottomTrailing'
        },
        dark: {
          colors: ['#101016', '#19141C', '#11181C', '#181415'],
          startPoint: 'topLeading',
          endPoint: 'bottomTrailing'
        }
      })}
      {layer({
        light: {
          colors: [
            'rgba(220, 87, 96, 0.12)',
            'rgba(235, 213, 234, 0.20)',
            'rgba(205, 234, 240, 0.18)',
            'rgba(246, 224, 214, 0.18)'
          ],
          startPoint: 'topTrailing',
          endPoint: 'bottomLeading'
        },
        dark: {
          colors: [
            'rgba(120, 42, 52, 0.20)',
            'rgba(43, 53, 74, 0.22)',
            'rgba(50, 42, 70, 0.20)',
            'rgba(23, 26, 34, 0.28)'
          ],
          startPoint: 'topTrailing',
          endPoint: 'bottomLeading'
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
