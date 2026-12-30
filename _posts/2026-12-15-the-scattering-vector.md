---
title: 산란 벡터 Q를 처음부터
description: 평면파와 파수 벡터에서 출발해 Q = k_f − k_i, |Q| = 4π sinθ/λ, Bragg 조건 Q = G, 그리고 k_i·Q = −|Q|²/2까지, 하나의 예시와 함께 정리한 공부 노트.
tags: [diffraction, scattering, study note]
lang: ko
---

공부하면서 정리한 노트입니다. 일반 식을 먼저 쓰고, 마지막에 예시 하나로 숫자를 확인합니다. 틀린 곳이 있으면 [GitHub 이슈](https://github.com/NaNIsaac/NaNIsaac.github.io/issues)로 알려 주세요.

## 배경

회절 데이터에서 Q를 읽기 전에, Q가 무엇의 차이이고 어느 방향을 가리키는지부터 정해 두려고 합니다. 이 노트는 평면파 하나가 탄성 산란하는 경우만 다룹니다. 굴절, 다중 산란, 비탄성 산란은 넣지 않습니다.

## 평면파와 파수 벡터

진공에서 파장이 $$\lambda$$인 평면파는

$$
\psi(\mathbf{r}, t) = \psi_0\, e^{i(\mathbf{k}\cdot\mathbf{r} - \omega t)}
$$

로 씁니다. 파수 벡터 $$\mathbf{k}$$의 크기는 $$\lvert\mathbf{k}\rvert = 2\pi/\lambda$$이고, 방향은 파가 나아가는 방향입니다. 위상이 같은 면은 $$\mathbf{k}\cdot\mathbf{r} = \text{const}$$이어서 $$\mathbf{k}$$에 수직인 평면입니다. X선의 파장은 광자 에너지 $$E$$에서 $$\lambda = hc/E$$로 구하고, 상수는 $$hc$$ = 12.3984 keV·Å입니다.

## 탄성 산란과 Q의 정의

입사파 $$\mathbf{k}_\mathrm{i}$$가 시료에서 $$\mathbf{k}_\mathrm{f}$$ 방향으로 산란되고 에너지가 변하지 않으면 파장이 같으므로

$$
|\mathbf{k}_\mathrm{f}| = |\mathbf{k}_\mathrm{i}| = k = \frac{2\pi}{\lambda}.
$$

산란 벡터는 두 벡터의 차이로 정의합니다.

$$
\mathbf{Q} = \mathbf{k}_\mathrm{f} - \mathbf{k}_\mathrm{i}.
$$

물리적으로 $$\hbar\mathbf{Q}$$는 시료가 광자에게 준 운동량입니다. 이 정의에서는 위치 $$\mathbf{r}$$의 산란체가 보내는 파에 $$e^{i(\mathbf{k}_\mathrm{i} - \mathbf{k}_\mathrm{f})\cdot\mathbf{r}} = e^{-i\mathbf{Q}\cdot\mathbf{r}}$$ 꼴의 위상이 붙습니다. 반대 부호 $$\mathbf{k}_\mathrm{i} - \mathbf{k}_\mathrm{f}$$를 Q로 쓰는 책도 있으므로, 다른 자료를 읽을 때는 부호부터 확인합니다.

세 벡터 $$\mathbf{k}_\mathrm{i}$$, $$\mathbf{k}_\mathrm{f}$$, $$\mathbf{Q}$$는 두 변의 길이가 같은 삼각형을 이룹니다. $$\mathbf{k}_\mathrm{i}$$와 $$\mathbf{k}_\mathrm{f}$$ 사이의 각 $$2\theta$$가 산란각입니다.

<svg viewBox="0 0 760 330" role="img" aria-label="산란 벡터 Q는 k_f에서 k_i를 뺀 벡터이고 반사면에 수직이다" style="width:100%;height:auto;color:var(--ink)"><marker id="a1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 z" fill="currentColor"/></marker><text x="20.0" y="28.0" text-anchor="start" font-size="15" font-family="inherit" fill="currentColor">실공간</text><line x1="40.0" y1="200.0" x2="340.0" y2="200.0" stroke="currentColor" stroke-width="1" opacity="0.55"/><line x1="40.0" y1="234.0" x2="340.0" y2="234.0" stroke="currentColor" stroke-width="1" opacity="0.55"/><line x1="40.0" y1="268.0" x2="340.0" y2="268.0" stroke="currentColor" stroke-width="1" opacity="0.55"/><line x1="40.0" y1="302.0" x2="340.0" y2="302.0" stroke="currentColor" stroke-width="1" opacity="0.55"/><line x1="190.0" y1="200.0" x2="190.0" y2="234.0" stroke="currentColor" stroke-width="1" opacity="0.0" marker-end="url(#a1)"/><line x1="47.8" y1="152.4" x2="190.0" y2="200.0" stroke="currentColor" stroke-width="1.6" opacity="1" marker-end="url(#a1)"/><line x1="190.0" y1="200.0" x2="332.2" y2="152.4" stroke="currentColor" stroke-width="1.6" opacity="1" marker-end="url(#a1)"/><line x1="190.0" y1="200.0" x2="268.2" y2="226.2" stroke="currentColor" stroke-width="1.2" opacity="0.6" stroke-dasharray="5 4"/><line x1="190.0" y1="200.0" x2="190.0" y2="82.0" stroke="currentColor" stroke-width="2.6" opacity="1" marker-end="url(#a1)"/><text x="178.0" y="88.0" text-anchor="end" font-size="17" font-family="'Times New Roman', serif" font-style="italic" fill="currentColor">Q</text><text x="110.9" y="164.2" text-anchor="end" font-size="17" font-family="'Times New Roman', serif" font-style="italic" fill="currentColor">k<tspan dy="4" font-size="12" font-style="normal">i</tspan><tspan dy="-4"></tspan></text><text x="318.0" y="143.2" text-anchor="start" font-size="17" font-family="'Times New Roman', serif" font-style="italic" fill="currentColor">k<tspan dy="4" font-size="12" font-style="normal">f</tspan><tspan dy="-4"></tspan></text><path d="M256.0,200.0 A66,66 0 0 0 252.6,179.1" fill="none" stroke="currentColor" stroke-width="1.2"/><text x="264.0" y="196.0" text-anchor="start" font-size="15" font-family="'Times New Roman', serif" font-style="italic" fill="currentColor">θ</text><path d="M282.9,231.1 A98,98 0 0 0 282.9,168.9" fill="none" stroke="currentColor" stroke-width="1.2"/><text x="298.0" y="222.0" text-anchor="start" font-size="15" font-family="'Times New Roman', serif" font-style="italic" fill="currentColor">2θ</text><line x1="404.0" y1="200.0" x2="404.0" y2="234.0" stroke="currentColor" stroke-width="1" opacity="1" marker-end="url(#a1)"/><line x1="404.0" y1="234.0" x2="404.0" y2="200.0" stroke="currentColor" stroke-width="1" opacity="1" marker-end="url(#a1)"/><text x="412.0" y="222.0" text-anchor="start" font-size="15" font-family="'Times New Roman', serif" font-style="italic" fill="currentColor">d</text><text x="44.0" y="322.0" text-anchor="start" font-size="13" font-family="inherit" fill="currentColor">반사면</text><text x="380.0" y="28.0" text-anchor="start" font-size="15" font-family="inherit" fill="currentColor">파수 벡터</text><line x1="470.0" y1="150.0" x2="657.7" y2="212.5" stroke="currentColor" stroke-width="1.6" opacity="1" marker-end="url(#a1)"/><line x1="470.0" y1="150.0" x2="657.7" y2="87.5" stroke="currentColor" stroke-width="1.6" opacity="1" marker-end="url(#a1)"/><line x1="659.7" y1="213.5" x2="659.7" y2="89.5" stroke="currentColor" stroke-width="2.6" opacity="1" marker-end="url(#a1)"/><line x1="470.0" y1="150.0" x2="659.7" y2="150.0" stroke="currentColor" stroke-width="1.1" opacity="0.6" stroke-dasharray="5 4"/><path d="M647.7,150.0 L647.7,138.0 L659.7,138.0" fill="none" stroke="currentColor" stroke-width="1"/><text x="564.8" y="211.7" text-anchor="middle" font-size="17" font-family="'Times New Roman', serif" font-style="italic" fill="currentColor">k<tspan dy="4" font-size="12" font-style="normal">i</tspan><tspan dy="-4"></tspan></text><text x="560.8" y="96.3" text-anchor="middle" font-size="17" font-family="'Times New Roman', serif" font-style="italic" fill="currentColor">k<tspan dy="4" font-size="12" font-style="normal">f</tspan><tspan dy="-4"></tspan></text><text x="673.7" y="156.0" text-anchor="start" font-size="17" font-family="'Times New Roman', serif" font-style="italic" fill="currentColor">Q = k<tspan dy="4" font-size="12" font-style="normal">f</tspan><tspan dy="-4"></tspan> − k<tspan dy="4" font-size="12" font-style="normal">i</tspan><tspan dy="-4"></tspan></text><path d="M521.2,167.1 A54,54 0 0 0 521.2,132.9" fill="none" stroke="currentColor" stroke-width="1.2"/><text x="532.0" y="156.0" text-anchor="start" font-size="15" font-family="'Times New Roman', serif" font-style="italic" fill="currentColor">2θ</text><text x="566.0" y="168.0" text-anchor="start" font-size="13" font-family="inherit" fill="currentColor">반사면 방향</text></svg>

*그림 1. 왼쪽은 실공간입니다. 입사 빔이 면과 이루는 각이 $$\theta$$이고, 산란 빔은 입사 방향에서 $$2\theta$$ 꺾입니다. 오른쪽은 같은 세 벡터를 꼬리를 맞춰 그린 벡터 삼각형입니다. $$\theta = 18.5^\circ$$로 그린 개략도입니다.*

## 크기: |Q| = 4π sinθ / λ

이등변삼각형의 꼭지각이 $$2\theta$$이므로, 꼭지에서 밑변에 내린 수선은 밑변 $$\lvert\mathbf{Q}\rvert$$를 반으로 나눕니다.

$$
\frac{|\mathbf{Q}|}{2} = k\sin\theta
\quad\Rightarrow\quad
|\mathbf{Q}| = 2k\sin\theta = \frac{4\pi\sin\theta}{\lambda}.
$$

## 방향: 반사면에 수직

탄성 조건 $$\lvert\mathbf{k}_\mathrm{f}\rvert = \lvert\mathbf{k}_\mathrm{i}\rvert$$이므로

$$
\mathbf{Q}\cdot(\mathbf{k}_\mathrm{f} + \mathbf{k}_\mathrm{i}) = |\mathbf{k}_\mathrm{f}|^2 - |\mathbf{k}_\mathrm{i}|^2 = 0
$$

입니다. $$\mathbf{k}_\mathrm{f} + \mathbf{k}_\mathrm{i}$$는 두 빔 방향의 이등분선, 곧 거울 반사를 일으키는 면 안의 방향입니다. 따라서 $$\mathbf{Q}$$는 이 반사면에 수직이고, 산란면 안에서 이등분선에 수직인 방향을 가리킵니다. 그림 1에서 면이 가로이면 $$\mathbf{Q}$$는 세로입니다.

## Bragg 조건: Q = G

간격이 $$d$$인 결정면의 역격자 벡터 $$\mathbf{G}$$는 면에 수직이고 $$\lvert\mathbf{G}\rvert = 2\pi/d$$입니다. 결정이 회절을 일으키는 조건은

$$
\mathbf{Q} = \mathbf{G}
$$

입니다. 크기만 비교하면 $$4\pi\sin\theta/\lambda = 2\pi/d$$, 곧

$$
\lambda = 2d\sin\theta
$$

로 Bragg 법칙과 같습니다. 방향 조건, 곧 $$\mathbf{Q}$$가 면에 수직이라는 것은 앞 절에서 이미 나왔습니다.

그림 2는 같은 조건을 역공간에서 본 Ewald 구입니다(2차원 단면이라 원으로 그렸습니다). $$\mathbf{k}_\mathrm{i}$$의 끝을 역공간의 원점에 두고, 시작점 C를 중심으로 반지름 $$k$$인 원을 그립니다. 원 위에 놓인 역격자점은 $$\lvert\mathbf{k}_\mathrm{f}\rvert = k$$를 만족하므로 회절을 일으킵니다.

<svg viewBox="0 0 720 340" role="img" aria-label="Ewald 원: 반지름이 k인 원이 역격자점 002를 지날 때 회절이 일어난다" style="width:100%;height:auto;color:var(--ink)"><marker id="a2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 z" fill="currentColor"/></marker><circle cx="235" cy="170" r="170" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.8"/><circle cx="234.3" cy="277.9" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="234.3" cy="224.0" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="234.3" cy="170.0" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="234.3" cy="116.0" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="288.3" cy="277.9" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="288.3" cy="224.0" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="288.3" cy="170.0" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="288.3" cy="116.0" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="342.3" cy="277.9" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="342.3" cy="224.0" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="342.3" cy="170.0" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="342.3" cy="116.0" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="396.2" cy="277.9" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="396.2" cy="224.0" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="396.2" cy="170.0" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="396.2" cy="116.0" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="450.2" cy="277.9" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="450.2" cy="224.0" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="450.2" cy="170.0" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="450.2" cy="116.0" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="504.1" cy="277.9" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="504.1" cy="224.0" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="504.1" cy="170.0" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="504.1" cy="116.0" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="558.1" cy="277.9" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="558.1" cy="224.0" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="558.1" cy="170.0" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="558.1" cy="116.0" r="2.6" fill="currentColor" opacity="0.4"/><circle cx="396.2" cy="224.0" r="4.2" fill="currentColor"/><circle cx="396.2" cy="116.0" r="4.2" fill="currentColor"/><line x1="235.0" y1="170.0" x2="394.2" y2="223.0" stroke="currentColor" stroke-width="1.6" opacity="1" marker-end="url(#a2)"/><line x1="235.0" y1="170.0" x2="394.2" y2="119.0" stroke="currentColor" stroke-width="1.6" opacity="1" marker-end="url(#a2)"/><line x1="396.2" y1="221.0" x2="396.2" y2="122.0" stroke="currentColor" stroke-width="2.6" opacity="1" marker-end="url(#a2)"/><text x="243.0" y="160.0" text-anchor="start" font-size="15" font-family="'Times New Roman', serif" font-style="italic" fill="currentColor">C</text><circle cx="235" cy="170" r="2.6" fill="currentColor"/><text x="321.6" y="221.0" text-anchor="middle" font-size="17" font-family="'Times New Roman', serif" font-style="italic" fill="currentColor">k<tspan dy="4" font-size="12" font-style="normal">i</tspan><tspan dy="-4"></tspan></text><text x="309.6" y="139.0" text-anchor="middle" font-size="17" font-family="'Times New Roman', serif" font-style="italic" fill="currentColor">k<tspan dy="4" font-size="12" font-style="normal">f</tspan><tspan dy="-4"></tspan></text><text x="410.2" y="176.0" text-anchor="start" font-size="17" font-family="'Times New Roman', serif" font-style="italic" fill="currentColor">Q = G</text><text x="410.2" y="246.0" text-anchor="start" font-size="14" font-family="inherit" fill="currentColor">000</text><text x="410.2" y="108.0" text-anchor="start" font-size="14" font-family="inherit" fill="currentColor">002</text><text x="20.0" y="28.0" text-anchor="start" font-size="15" font-family="inherit" fill="currentColor">역공간</text></svg>

*그림 2. Ewald 원. 점은 역격자점이고, 원이 지나는 000과 002에서 $$\mathbf{Q} = \mathbf{G}$$입니다. $$\theta = 18.5^\circ$$로 그린 개략도입니다.*

결정을 돌릴 때 역격자점이 원을 가로지르는 모습은 이 사이트의 [Ewald 실험](/lab/ewald/)에서 직접 볼 수 있습니다.

## 입사 빔은 항상 Q를 거슬러 간다

$$\mathbf{k}_\mathrm{f} = \mathbf{k}_\mathrm{i} + \mathbf{Q}$$의 제곱이 $$k^2$$이므로

$$
k^2 = k^2 + 2\,\mathbf{k}_\mathrm{i}\cdot\mathbf{Q} + |\mathbf{Q}|^2
\quad\Rightarrow\quad
\mathbf{k}_\mathrm{i}\cdot\mathbf{Q} = -\frac{|\mathbf{Q}|^2}{2}.
$$

같은 식에서 $$\mathbf{k}_\mathrm{f}\cdot\mathbf{Q} = +\lvert\mathbf{Q}\rvert^2/2$$도 나옵니다. 두 벡터 사이의 각은

$$
\cos\angle(\mathbf{k}_\mathrm{i}, \mathbf{Q}) = -\frac{|\mathbf{Q}|}{2k} = -\sin\theta
$$

이므로 $$\mathbf{k}_\mathrm{i}$$와 $$\mathbf{Q}$$ 사이의 각은 항상 $$90^\circ + \theta$$입니다. 산란이 일어나면 $$\theta > 0$$이므로 입사 빔은 Q 방향의 반대쪽 성분을 가지고, 그 크기는 $$k\sin\theta$$입니다. Ewald 원이 역공간의 원점을 지나야 하는 것도 같은 말입니다.

## 예시: 입방 페로브스카이트의 (002)

아래는 일반 식에 숫자를 넣어 본 **예시**입니다. 면간격이 $$d_{002} = 0.1953\ \text{nm}$$인 입방 페로브스카이트를 고르면 격자상수는 $$a = 2 d_{002} = 0.3906\ \text{nm}$$입니다. 광자 에너지는 10 keV입니다.

| 양 | 식 | 값 |
|---|---|---|
| 파장 | $$\lambda = hc/E$$ | 0.1240 nm |
| 파수 | $$k = 2\pi/\lambda$$ | 50.68 nm⁻¹ |
| Bragg 각 | $$\sin\theta = \lambda/2d$$ | 0.3174, $$\theta = 18.51^\circ$$ |
| 산란각 | $$2\theta$$ | 37.01° |
| 산란 벡터 크기 | $$4\pi\sin\theta/\lambda$$ | 32.17 nm⁻¹ |
| 역격자 벡터 크기 | $$2\pi/d$$ | 32.17 nm⁻¹ |
| $$\mathbf{k}_\mathrm{i}\cdot\mathbf{Q}$$ | $$-\lvert\mathbf{Q}\rvert^2/2$$ | $$-518\ \text{nm}^{-2}$$ |
| $$\mathbf{k}_\mathrm{i}$$와 $$\mathbf{Q}$$ 사이의 각 | $$\arccos(-\sin\theta)$$ | 108.51° |

산란 벡터 크기와 역격자 벡터 크기가 같은 것이 Bragg 조건입니다. 108.51°는 $$90^\circ + 18.51^\circ$$입니다. 이 숫자들은 저장소의 `tests/scattering-vector.test.cjs`가 $$d$$와 $$E$$에서 다시 계산해, 이 글에 적힌 값과 맞는지 확인합니다. `node --test tests/scattering-vector.test.cjs`로 실행합니다.

## 다음

이 노트는 Q를 정의하고 방향과 크기를 구하는 데까지입니다. 검출기 위의 한 점에서 Q를 계산하려면 실험실 좌표계에서 $$\mathbf{k}_\mathrm{f}$$의 방향을 잡아야 합니다. 이는 다음 노트에서 다룹니다.
