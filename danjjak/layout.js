// 판의 칸·길·문·성 자리 (화면용. core.js 의 값과 같다)
export const PATH=[[3.4,2],[1,2],[1,5],[-1,5],[-1,2],[-3,2],[-3,0],[3.6,0]];
export const TILES=[];for(let x=-2;x<=2;x++)TILES.push([x,1]);for(let z=2;z<5;z++)TILES.push([0,z]);for(const x of[-3,-2,2,3])for(let z=3;z<6;z++)TILES.push([x,z]);
export const GATE=[3.4,2],CASTLE=[3.3,0],PITCH=1.3266;// 판을 내려다보는 각(76도): 칸이 거의 정사각형
