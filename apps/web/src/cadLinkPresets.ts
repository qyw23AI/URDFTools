const legNames = ['FR', 'FL', 'RR', 'RL'];

export const CAD_LINK_PRESETS = [
  {id: 'quadruped8', label: '8 自由度四足', source: '每腿大腿、小腿各 1 个活动 Link',
    names: legNames.flatMap(leg => [`${leg}_thigh`, `${leg}_calf`])},
  {id: 'quadruped12', label: '12 自由度四足 · A1', source: '沿用仓库 A1 URDF 的活动 Link 名称',
    names: legNames.flatMap(leg => [`${leg}_hip`, `${leg}_thigh`, `${leg}_calf`])},
  {id: 'humanoid29', label: '29 自由度人形 · G1', source: '沿用仓库 G1 29DOF URDF 的活动 Link 名称',
    names: [
      'left_hip_pitch_link', 'left_hip_roll_link', 'left_hip_yaw_link', 'left_knee_link',
      'left_ankle_pitch_link', 'left_ankle_roll_link',
      'right_hip_pitch_link', 'right_hip_roll_link', 'right_hip_yaw_link', 'right_knee_link',
      'right_ankle_pitch_link', 'right_ankle_roll_link',
      'waist_yaw_link', 'waist_roll_link', 'torso_link',
      'left_shoulder_pitch_link', 'left_shoulder_roll_link', 'left_shoulder_yaw_link', 'left_elbow_link',
      'left_wrist_roll_link', 'left_wrist_pitch_link', 'left_wrist_yaw_link',
      'right_shoulder_pitch_link', 'right_shoulder_roll_link', 'right_shoulder_yaw_link', 'right_elbow_link',
      'right_wrist_roll_link', 'right_wrist_pitch_link', 'right_wrist_yaw_link'
    ]}
] as const;
