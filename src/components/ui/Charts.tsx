import React, { useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { colors } from '../../theme';

interface BarDatum {
  label: string;
  value: number;
}

interface SimpleBarChartProps {
  data: BarDatum[];
  height?: number;
  barColor?: string;
}

export const SimpleBarChart: React.FC<SimpleBarChartProps> = ({
  data,
  height = 190,
  barColor = colors.green600,
}) => {
  const [width, setWidth] = useState(300);

  const onLayout = (e: LayoutChangeEvent) => {
    setWidth(Math.max(200, e.nativeEvent.layout.width));
  };

  const padLeft = 42;
  const padRight = 12;
  const padTop = 14;
  const padBottom = 26;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;
  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const slotW = chartW / Math.max(data.length, 1);
  const barW = Math.min(28, slotW * 0.56);

  const yTicks = [0, 0.5, 1];

  return (
    <View onLayout={onLayout} style={styles.wrap}>
      <Svg width={width} height={height}>
        {yTicks.map((ratio, idx) => {
          const y = padTop + chartH * (1 - ratio);
          const tickVal = Math.round(maxVal * ratio);
          const formatted =
            tickVal >= 1000 ? `${Math.round(tickVal / 1000)}k` : `${tickVal}`;
          return (
            <React.Fragment key={idx}>
              <Line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke={colors.gray200}
                strokeDasharray="3,3"
                strokeWidth={1}
              />
              <SvgText
                x={padLeft - 6}
                y={y + 4}
                fontSize={10}
                fill={colors.gray500}
                textAnchor="end"
              >
                {formatted}
              </SvgText>
            </React.Fragment>
          );
        })}

        {data.map((d, index) => {
          const barH = (d.value / maxVal) * chartH;
          const x = padLeft + index * slotW + (slotW - barW) / 2;
          const y = padTop + chartH - barH;
          return (
            <React.Fragment key={d.label}>
              <Rect
                x={x}
                y={y}
                width={barW}
                height={Math.max(barH, 2)}
                rx={4}
                fill={barColor}
              />
              <SvgText
                x={padLeft + index * slotW + slotW / 2}
                y={height - 6}
                fontSize={11}
                fill={colors.gray600}
                textAnchor="middle"
              >
                {d.label}
              </SvgText>
            </React.Fragment>
          );
        })}
      </Svg>
    </View>
  );
};

export interface LineSeries {
  key: string;
  color: string;
  values: number[];
}

interface SimpleLineChartProps {
  labels: string[];
  series: LineSeries[];
  height?: number;
}

export const SimpleLineChart: React.FC<SimpleLineChartProps> = ({
  labels,
  series,
  height = 190,
}) => {
  const [width, setWidth] = useState(300);

  const onLayout = (e: LayoutChangeEvent) => {
    setWidth(Math.max(200, e.nativeEvent.layout.width));
  };

  const padLeft = 34;
  const padRight = 14;
  const padTop = 14;
  const padBottom = 26;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const allValues = series.flatMap((s) => s.values);
  const maxVal = Math.max(...allValues, 1);
  const minVal = Math.min(...allValues, 0);
  const range = Math.max(maxVal - minVal, 1);
  const stepX = chartW / Math.max(labels.length - 1, 1);

  const yTicks = [0, 0.5, 1];

  return (
    <View onLayout={onLayout} style={styles.wrap}>
      <Svg width={width} height={height}>
        {yTicks.map((ratio, idx) => {
          const y = padTop + chartH * (1 - ratio);
          const val = Math.round(minVal + range * ratio);
          return (
            <React.Fragment key={idx}>
              <Line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke={colors.gray200}
                strokeDasharray="3,3"
                strokeWidth={1}
              />
              <SvgText
                x={padLeft - 6}
                y={y + 4}
                fontSize={10}
                fill={colors.gray500}
                textAnchor="end"
              >
                {val}
              </SvgText>
            </React.Fragment>
          );
        })}

        {labels.map((label, idx) => (
          <SvgText
            key={label}
            x={padLeft + idx * stepX}
            y={height - 6}
            fontSize={11}
            fill={colors.gray600}
            textAnchor="middle"
          >
            {label}
          </SvgText>
        ))}

        {series.map((s) => {
          const points = s.values.map((v, idx) => {
            const x = padLeft + idx * stepX;
            const y = padTop + chartH - ((v - minVal) / range) * chartH;
            return { x, y };
          });
          const d = points
            .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
            .join(' ');
          return (
            <React.Fragment key={s.key}>
              <Path d={d} stroke={s.color} strokeWidth={2.5} fill="none" />
              {points.map((p, idx) => (
                <Circle key={idx} cx={p.x} cy={p.y} r={3.5} fill={s.color} />
              ))}
            </React.Fragment>
          );
        })}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
  },
});
