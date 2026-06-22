import React from "react";
import Svg, { Rect, Text, Defs, RadialGradient, Stop, G, Filter, FeGaussianBlur, FeMerge, FeMergeNode } from "react-native-svg";

interface Props {
  size?: number;
}

export default function MysteryCardLogo({ size = 96 }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Defs>
        <RadialGradient id="cardGrad" cx="50%" cy="40%" r="55%">
          <Stop offset="0%" stopColor="#4a0066" />
          <Stop offset="100%" stopColor="#0a0010" />
        </RadialGradient>
      </Defs>

      {/* Back card */}
      <G rotation={8} origin="60, 60">
        <Rect x={24} y={12} width={76} height={100} rx={10} ry={10} fill="#1a001f" stroke="#440066" strokeWidth={1} opacity={0.85} />
      </G>

      {/* Front card */}
      <G rotation={-6} origin="60, 60">
        <Rect x={22} y={10} width={76} height={100} rx={10} ry={10} fill="url(#cardGrad)" stroke="#7700bb" strokeWidth={1.5} />
        <Rect x={28} y={16} width={64} height={88} rx={6} fill="none" stroke="#5500aa" strokeWidth={0.8} strokeDasharray="3,4" opacity={0.5} />
        <Text x={30} y={26} fontFamily="serif" fontSize={11} fill="#aa44ee" opacity={0.8}>♠</Text>
        {/* Glow layer */}
        <Text x={60} y={74} fontFamily="serif" fontSize={58} fontWeight="900" fill="#dd00ff" textAnchor="middle" opacity={0.18}>?</Text>
        {/* Main question mark */}
        <Text x={60} y={74} fontFamily="serif" fontSize={58} fontWeight="900" fill="#cc33ff" textAnchor="middle" opacity={0.95}>?</Text>
      </G>
    </Svg>
  );
}
