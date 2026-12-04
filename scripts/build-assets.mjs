// KayKit modellerini sitenin yükleyeceği iki dosyaya derler:
//   public/models/world.glb      seçili karo, bina ve süs modelleri; her biri adıyla bir kök düğüm
//   public/models/character.glb  Rogue_Hooded + seçili animasyon klipleri
// Kaynaklar _assets/kaykit altında (git'e girmez). Çalıştır: npm run assets
import { mkdir, stat } from 'node:fs/promises';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, mergeDocuments, meshopt, prune, quantize, resample, unpartition, weld } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';

const HEX = '_assets/kaykit/KayKit_Medieval_Hexagon_Pack_1.0_FREE/Assets/gltf/';
const ADV = '_assets/kaykit/KayKit_Adventurers_2.0_FREE/';
const CIKTI = 'public/models/';

// Dünyada kullanılan modeller. Yeni bir model gerekirse buraya ekle; ad, düğüm adı olur.
const DUNYA = [
  'tiles/base/hex_grass', 'tiles/base/hex_water',
  'tiles/roads/hex_road_A', 'tiles/roads/hex_road_L', 'tiles/roads/hex_road_M',
  'buildings/blue/building_castle_blue', 'buildings/blue/building_tower_A_blue',
  'buildings/blue/building_tavern_blue', 'buildings/blue/building_blacksmith_blue',
  'buildings/blue/building_home_A_blue', 'buildings/blue/building_home_B_blue',
  'buildings/blue/building_well_blue', 'buildings/blue/building_windmill_blue',
  'decoration/nature/trees_A_small', 'decoration/nature/trees_A_medium', 'decoration/nature/trees_B_large',
  'decoration/nature/tree_single_A', 'decoration/nature/tree_single_B',
  'decoration/nature/rock_single_A', 'decoration/nature/rock_single_C',
  'decoration/nature/hills_A_trees', 'decoration/nature/mountain_A_grass_trees',
  'decoration/props/flag_blue', 'decoration/props/barrel', 'decoration/props/crate_A_big',
  'decoration/props/sack', 'decoration/props/wheelbarrow',
];

// Karakterin kullandığı klipler ve geldikleri rig dosyası.
const KLIPLER = {
  'Animations/gltf/Rig_Medium/Rig_Medium_General.glb': ['Idle_A', 'Interact'],
  'Animations/gltf/Rig_Medium/Rig_Medium_MovementBasic.glb': ['Walking_A', 'Running_A'],
};

await MeshoptEncoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });

// ponytail: quantize yok. Nicemleme düğümlere ölçek ekler; dünya geometriyi InstancedMesh'e
// doğrudan aldığı için düz float daha basit. Boyut hedefi aşılırsa quantize + düğüm matrisi ekle.
const sikistir = [dedup(), prune(), weld(), unpartition(), meshopt({ encoder: MeshoptEncoder, level: 'medium', quantize: false })];
// Karakter GLTFLoader ile olduğu gibi yüklenir; nicemleme burada güvenli ve dosyayı küçültür.
const sikistirNicemle = [resample(), dedup(), prune(), weld(), quantize(), unpartition(), meshopt({ encoder: MeshoptEncoder, level: 'medium' })];

async function dunya() {
  const doc = await io.read(HEX + DUNYA[0] + '.gltf');
  const sahne = doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0];
  const adlandir = (s, yol) => s.listChildren().forEach((n) => n.setName(yol.split('/').pop()));
  adlandir(sahne, DUNYA[0]);
  for (const yol of DUNYA.slice(1)) {
    const kaynak = await io.read(HEX + yol + '.gltf');
    const eslesme = mergeDocuments(doc, kaynak);
    const yeniSahne = eslesme.get(kaynak.getRoot().listScenes()[0]);
    adlandir(yeniSahne, yol);
    for (const n of yeniSahne.listChildren()) sahne.addChild(n);
    yeniSahne.dispose();
  }
  await doc.transform(...sikistir);
  return doc;
}

async function karakter() {
  const doc = await io.read(ADV + 'Characters/gltf/Rogue_Hooded.glb');
  const dugumler = new Map(doc.getRoot().listNodes().map((n) => [n.getName(), n]));
  for (const [dosya, adlar] of Object.entries(KLIPLER)) {
    const rig = await io.read(ADV + dosya);
    // Sampler'ları da at: yalnızca animasyonu atınca verisi dosyada kalıyor.
    for (const a of rig.getRoot().listAnimations()) {
      if (adlar.includes(a.getName())) continue;
      a.listSamplers().forEach((s) => s.dispose());
      a.dispose();
    }
    // Rig dosyasındaki manken gövdesine gerek yok; yalnızca klipler lazım.
    for (const x of [...rig.getRoot().listMeshes(), ...rig.getRoot().listSkins()]) x.dispose();
    const eslesme = mergeDocuments(doc, rig);
    // Klipleri karakterin aynı adlı kemiklerine bağla, rig'in kendi sahnesini at.
    for (const a of rig.getRoot().listAnimations()) {
      for (const k of eslesme.get(a).listChannels()) {
        const hedef = dugumler.get(k.getTargetNode()?.getName());
        if (!hedef) throw new Error(`Kemik bulunamadı: ${k.getTargetNode()?.getName()}`);
        k.setTargetNode(hedef);
      }
    }
    for (const x of [...rig.getRoot().listNodes(), ...rig.getRoot().listScenes()]) eslesme.get(x)?.dispose();
  }
  await doc.transform(...sikistirNicemle);
  return doc;
}

await mkdir(CIKTI, { recursive: true });
for (const [ad, uret, sinir] of [['world.glb', dunya, 1.5e6], ['character.glb', karakter, 6e5]]) {
  const doc = await uret();
  await io.write(CIKTI + ad, doc);
  const { size } = await stat(CIKTI + ad);
  const r = doc.getRoot();
  console.log(`${ad}: ${(size / 1024).toFixed(0)} KB (sınır ${sinir / 1024 | 0} KB) · ${r.listNodes().length} düğüm · ${r.listMeshes().length} mesh · ${r.listTextures().length} doku · ${r.listAnimations().map((a) => a.getName()).join(',') || 'animasyon yok'}`);
  if (size > sinir) process.exitCode = 1;
}
