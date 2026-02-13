import {Sequence} from 'remotion';
import {zIndex} from '../constants';
import {YukkuriFace} from './Face/YukkuriFace';
import {VideoConfig} from './yukkuriVideoConfig';
import {useMemo} from 'react';
import {buildFaceMouthMaps} from '../utils/buildFaceMouthMaps';

export type Props = {
  videoConfig: VideoConfig;
};

export const YukkuriSequence: React.FC<Props> = ({videoConfig}) => {
  const maps = useMemo(() => buildFaceMouthMaps(videoConfig), [videoConfig]);

  return (
    <Sequence>
      <div style={reimuStyle}>
        <YukkuriFace isReimu maps={maps} />
      </div>
      <div style={marisaStyle}>
        <YukkuriFace isReimu={false} maps={maps} />
      </div>
    </Sequence>
  );
};

const reimuStyle: React.CSSProperties = {
  position: 'absolute',
  right: '10px',
  bottom: '180px',
  zIndex: zIndex.yukkuri,
};

const marisaStyle: React.CSSProperties = {
  position: 'absolute',
  left: '-5px',
  bottom: '180px',
  zIndex: zIndex.yukkuri,
};
