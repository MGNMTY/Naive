#!/bin/bash
# Deletes 160 leftover branches of MGNMTY/Naive, agreed on December 30.
# A branch that has moved since stays; one that is already gone is skipped.
# Run: bash delete-branches.sh
REMOTE="${1:-https://github.com/MGNMTY/Naive.git}"
work=$(mktemp -d); cd "$work" || exit 1; git init -q .
have=$(git ls-remote --heads "$REMOTE") || exit 1
[ -n "$have" ] || { echo "GitHub's list of branches can't be read; nothing deleted."; exit 1; }
args=(); refs=(); gone=0; moved=0
while read -r sha name; do
  [ -n "$name" ] || continue
  now=$(echo "$have" | awk -v r="refs/heads/$name" '$2==r{print $1}')
  [ -n "$now" ] || { gone=$((gone+1)); continue; }
  [ "$now" = "$sha" ] || { echo "moved, kept: $name"; moved=$((moved+1)); continue; }
  args+=("--force-with-lease=refs/heads/$name:$sha"); refs+=(":refs/heads/$name")
done <<'LIST'
d2603cc4897a47de79fe111294a67da17541a576 claude/1-1-1-failure-modes-docs
27c93fcacd18dab9805614c00f8434296db8027d claude/aspect-goods
79be62be22d224b2616086e8ad12035791877f6b claude/aspect-question-probes
c4f06cd61bfb757a88347a750d64eb3f297fc24a claude/build-906-1797862453
948a05093d71fd281661bc4c210d6f33824d9d40 claude/ci-touched-steps-2
571bc3692053043dadf871834061556e4b63a2d7 claude/customer-service-fixture-line
93fefdf224de6be2a36bc98022cd6089c5fdca7f claude/declared-search-179819894125161
cb6f5708929452e671e376df07f60a8bf7f3268b claude/design-gaps-block
a8b89123dc0ce588b2f59085edcf85be7237bfaa claude/essence-states-179844446322922
0d557452c0a3de15211bd33e93964fc1647345cd claude/file-timeline
df79c38a70c8fcc8a6862fe25c2a95f2b5801e19 claude/gap-table-decision
d7ebb7d23f3d026f8ef59378c0fc3f5a39d1fbe0 claude/kernel-apps
8c1b6c50d511780bd2112824e7a9f030655a33c2 claude/kernel-as-of
59cbad622e10ec08be555fe7c124c276032661e1 claude/kernel-break-1798082500
21b47b9d266047511ffcf20943c020a755e76822 claude/kernel-bug-paths
f391cd9205cff3c922d0cb97e43baf779aed3391 claude/kernel-call-again
15eabf568367c19853376ed7e8a54ea84d445a28 claude/kernel-cloudflare
dbe306bc2b31dfe1339ca32f2a8cacbe67ea6867 claude/kernel-delegated-rights
b2516da5eb50d4fbe31a5f669ef470f4f9de9d95 claude/kernel-earlier-tables
ffb409b94a03fffd04201e37289abdb3141543c0 claude/kernel-eight-aspects
8dbb3aa7dcdbc080044b7a53dc8637f07d397a38 claude/kernel-equals
0814df1efd6ae792fadca4bb78f507e5f4db917c claude/kernel-erasure
c4faccff6b7f98d0dd5acb69719f558b7d4acf40 claude/kernel-every-rule
5855fff26718016745e72d838bdbf2daec7a98cf claude/kernel-failed-effects
26a9bc007e37078124d8979c785202bf6c1fc7e2 claude/kernel-field-rules
5f719869b56b70c640800ee59b1819dde3b390e6 claude/kernel-guard-reads
ad994682d1efb9d64371ac0982faf7cfcc543049 claude/kernel-joined-1798083500
4c93afe391036991f4632566bc281487fd70ee2e claude/kernel-joined-1798084800
c513e8c9fe6dea195a4776e2e1ee702637502f8a claude/kernel-lasting-engine-1798079943
a860560fdf96999f7904198e05d3f6f3e221720a claude/kernel-named-services
b0b1f1b8245ec345089e22d90c0a46fb7be9c916 claude/kernel-node-version
b93d8fb18114f1fa0c9fe50254a5ac5f417bacbd claude/kernel-one-way-in
d6a30ffb21a7c11b6a9eb76564eeca0851708025 claude/kernel-package
1928fd4f3a5eafc2c54d6cb830733bdcb9a884f0 claude/kernel-projector
e073396f0f9c86ad4593c5e10464e2866c7cefce claude/kernel-promised-results
609b86fbba1e2c0657385f817c17f5be3a36b1ef claude/kernel-published-envelope
4b578e9a46272b72098b4ab66caac6910b03d8bc claude/kernel-random-1798082500
40e841f525ee9f995ca2dc9654a4c0887f44e0ce claude/kernel-read-once
6bb0608ce54b995758ca6266185431f86d367af5 claude/kernel-reads-by-reader
d2ca0e7fe862276e9efb01f01fc1f39bdd8983f3 claude/kernel-receipts
c3105c6db3af035a689964bd679228346c01c8d1 claude/kernel-runtime-scenarios
6b476cd0f6e6096de2114cc521f3bb7674b346b6 claude/kernel-same-thing
2db05e423aaf39fcee824c842351240e52d7144a claude/kernel-saved-state
cb7a8352d1e828b3875071bfe74360c1bc3db16e claude/kernel-scenarios
d99d497c47ce31b9940a9289c84be221dfb3975d claude/kernel-sealed-lines
b344d9b094c508c4ff601d11f9678c5368c879ed claude/kernel-service-keys
1876734e9482b3db8e0256d17f2008476cd32233 claude/kernel-start-1798082500
0914d758597ca5f22fc6a9eb2d38c4f66832a4bd claude/kernel-two-models
2c7c0988cfed83c6d2148e6e955d20518be4808c claude/kernel-view-gaps
0bd92099fe4c7df17ec797936253c78a4c7dc2e1 claude/naive-bets-and-plans
1331b24585131452f61f0389e3931593939026a1 claude/naive-decisions-door
56ff400b469e14b8621f79837396871279980abf claude/naive-document-events
19d650078a33489b384d4500ff4a927ffc9f8223 claude/naive-first-day
034c3b54f462a1e0adaff6e2a22855e6896fecac claude/naive-gaps-door
dad3060c9149649ab918f508667d128d2a843bc5 claude/naive-hand-records
4efa962290bd5778730dcf09b5e0dbc50b578464 claude/naive-kept-edges
d17733db91ec874d9b252bec2d831baf9bd5a93a claude/naive-kept-records
cfe653b879061b6141c212c269c81bf09f57f899 claude/naive-loops-door
6885db8a7e1348b2d5e16b7d0f2950aa12e22135 claude/naive-occurrences-door
4cd978fc6d213ecbad50fafbbfbd3bfbf649cccc claude/naive-permissions-door
dfa5b80f8fbc994423156da0be9b03ff0eccbcf3 claude/naive-record-edges
333ee6efb4858a0436a41f5385fa25239cb027db claude/naive-record-events
81b182bb8696b4ef2fbfd7ec61e5fca4d36f7210 claude/naive-reference-paths
73c9fb5d4d0f81a1d98c2af251d5f477b39ab5c6 claude/naive-runs-door
119487f0fcaa993004db7013bf88ba66bffb753b claude/naive-send-back
8effc172a740e0193a258e59a077bbf1bfdda391 claude/naive-status-rules
c1f5cf1940b4ba08a267011a5e094f782a1ee229 claude/naive-target-parts-door
463ba68826d1dbb41ab8f5db910bc07b72833239 claude/naive-vocabulary
60b822c6cf9f641f1b287aa3fbb614a749fd32d6 claude/new-stack-179808630525349
5bc4acfd2447b33a539d1d4a52b1a0b0fd3fb612 claude/no-new-notes
cb62586af1b2f0e29e2f9ac72a34235d0e9d9a3f claude/ns-5-every-process-1798086836
54a10acb7d1b3ac78aafb7672e21071fac1acada claude/ns-approving-1798086838
600f0d203c82167c8772a196d60975ae6356bc4f claude/ns-documents-1798086830
3570e1849790e3439d069fc2a205dc00ad542a71 claude/ns-neon-1798086841
26b4706451c757e79bde91d834ac73601c41dcba claude/ns-people-1798086824
1bcc0ebf1ddcb862566e814c9332d31cc7768259 claude/open-build-view-parts
fcfd90f507c18aa0c9dab66c8f9e5615730d53ca claude/phase-questions
1ee5ca4f7b08d5ab19b9b518651d968e9a2ada57 claude/plan-sarif-located-1798469291
c8f26af5efcc583d9c0bc7eca34f6037a070f174 claude/plan-sarif-validator-1798469014
6bac7d188354199c295f68c4f9be057cae8a0038 claude/platform-layers-1798271063
e59325ccb63ceb7828761688911f2f953adc2c9f claude/port-names-merge
77a998ffea7cfd385d5d34f7ea3260d9c4b72d9d claude/project-thread-0jg3ql-inputs
a48cf6c051fe2bac2260bffdec2dda846ea30834 claude/project-thread-0jg3ql-late-addition
82dcae8e53945956591084bd06096c2daeb0f456 claude/project-thread-0jg3ql-metric-choice
d959aa5d56c3ed3b2412b8e9dc2e7fc56b5cfa9b claude/project-thread-0jg3ql-metric-period
6feba1a8cfbed347a63a0ca155404870d3d02632 claude/project-thread-0jg3ql-programs
69161019da6cefcca4e11aab035a979153964f4d claude/project-thread-0jg3ql-standins
cb1e71b1507d562ff2e9ec9a71425315c9f8b184 claude/project-thread-0jg3ql-structure
cd0b9f23c605ce671be9433811835e816d94e942 claude/project-thread-0jg3ql-two-writers
47c3ef002419cea7c64c3d3073173641c67091e4 claude/project-thread-0jg3ql-workers
9566206f25a9f3f0c339f54880156cf581d2af15 claude/project-thread-0leaqx
0a22cd5b143218d526a18dba98d06cde4604726b claude/project-thread-24nuxl-request-acts
852bd8bb96680b2d7e479b13f8983185211412aa claude/project-thread-24nuxl-silent
ff25ea51929daea52e6cc3accf86226047311c27 claude/project-thread-24nuxl-strategy-requests
962019b28e545770ab168d9eb6f4e6c2d40c963e claude/project-thread-24nuxl-types
f383b5937132d2bfbdb4cdc98bf3b15707267572 claude/project-thread-5r0179-gathered-test
8034bdfe95b1559d25f87d4f56b14f127f10dca5 claude/project-thread-5r0179-reason-giver
64c08ddc86edef142b50db71087c053629f30236 claude/project-thread-5r0179-remote-decision
02c27d0f1c9a2ecb887fef9f2ccb57c60bc793b1 claude/project-thread-6t2k1l-drafted-types
e74e1d6a1d0820a021260e2f60e1f46557bf72d5 claude/project-thread-6t2k1l-silent
1d2187a3ade3a96a1269a7a5c3449a15b2034dac claude/project-thread-9f6mux
3dda8a9dcd916a23cac44cf7ec1a8c651bad481e claude/project-thread-anbx6g
bdd760827ed6787635c49025686790ea8ac3281c claude/project-thread-ao1wja-chart-of-accounts
ace62ef7a7ce4e19f7442cda7a9f1a769f3f6414 claude/project-thread-ao1wja-data-quality
c231e04081a8563bc74cfe3b7d5bed52ef11ebb9 claude/project-thread-ao1wja-document-gaps
863d07237d5b7bfd80b7f58d4cc73b7ca9b3b2fe claude/project-thread-ao1wja-financial-facts
0a1ec36e83bde58a5965a3de7539931596e491df claude/project-thread-ao1wja-financial-statements
5790b5184f1fc9c0766543811d95cf2d6b29f099 claude/project-thread-ao1wja-fiscal-calendar
fb6e3f44b7f577ad6101e0a5f71e192847040c0c claude/project-thread-ao1wja-invoices-payments
805f1d8f15cb2ead177062fa69e9b6ab08e5f49d claude/project-thread-ao1wja-language-tags
86e4020d525cb071cc31a4a9d8034df2fbd73ef8 claude/project-thread-ao1wja-napcs
e70fb76fadc977069115c79ec9d1de1744c7cce1 claude/project-thread-ao1wja-sustainability
1e0eed36515a8bd3543a73a1bd57f8bb2ddadc97 claude/project-thread-hzr8du
0abfb32b7a871bcb3c82c3077ad289aa20b29dbf claude/project-thread-i72ylu-asked-again-2
d32e34231ef6be65154d7266974c9c88fb86e3ff claude/project-thread-i72ylu-reach
a7035cbee08f536bae399d2626b34464047fc472 claude/project-thread-i72ylu-sources-asked-again
3e4ea99c688d09745125fb50a624ab8ba02e4485 claude/project-thread-i72ylu-writes
697ebc007816cb47ff41cd307f9b34a6bbebafda claude/project-thread-ku0gfc
9413e8c971508851c3e8f52d76583d137d2edd0e claude/project-thread-pzau79-silent
d6f69d199e7e6d1267847474b03bf01ab9cef582 claude/project-thread-s4l06s
1ed8cf5652f7ba02fd6654e28a600f51c1217c72 claude/project-thread-s4l06s-real-starts
4b0e81a860230519205c479444ce9c6827dae0d0 claude/project-thread-s4l06s-shared-record
5f519141e78d5514eb6abd05d874c282a147c05c claude/project-thread-s4l06s-silent
3ef9b1e127db898a1da34f5dfecc7f2879580971 claude/project-thread-s4l06s-two-askers
2dc785f6a8b8ace48ecae93ab230e3ec1584945d claude/project-thread-t0ebso
f02cf4ca3bf6438dbdd64a17b56bdf99399e3bbd claude/project-thread-t0ebso-asked-too-often
766fc6226063123a4a43e2ccaf18ac0bb887bfc5 claude/project-thread-t0ebso-build-91
112107370fe8aa75dff1a042e8f2bec63af63c9b claude/project-thread-t0ebso-build-92
4854c41ada16bacdaae30fd9191bfe61cb088416 claude/project-thread-t0ebso-build-934
a8299a76aaca1314f2192fb2dc1cf047f52ef28a claude/project-thread-t0ebso-build-95611
7e37038d72a80b597453a5a6e4dd0074658203bd claude/project-thread-t0ebso-build-97
4daa3c085f82010b16aca3aeac802fcf7a19815c claude/project-thread-t0ebso-build-989
8d8e07bd90001497b945ab71055b8174139556f3 claude/project-thread-t0ebso-documents
0dfd7e247e5fbf2656d250ff7cf1235425a48ae7 claude/project-thread-t0ebso-writes
7716c0faf1f089f8ea012277a7af0f617b5ce5e8 claude/project-thread-ts6m0l
02fce7003d7d6404b47cc9c475994144367e33f0 claude/project-thread-tvlzyk-when
67d23a60ceede2305d63408e673c64392886fdfe claude/project-thread-vecpf2-record-types
1e1e8691e3980355e1f9b7b9242e7590cfbf85a0 claude/project-thread-vecpf2-unused-code
25a193361d35838e6a5e0c16f8bbe8c2ea9e2183 claude/project-thread-w15vnp-child-runs
aed3cd0fd99116082607d26eae02b602e7a6cb8f claude/project-thread-yu58s8-documents
45711eddac32e675072514e41a995d3e2eae8dbf claude/project-thread-yu58s8-types
d765e29c12a109de0a18d9155ea2ab2ddc0264d5 claude/project-thread-yu58s8-writes
8d5afa8ecef2aa712b169b3d566f2120bfdb4aac claude/project-thread-z2jfpl
acfbe71a47356a1be24aa328ca46e4782138b903 claude/question-names-the-work-1798471063
63ae5c2dfe9df7466a7bcf29e479d154e0e49b77 claude/runs-on-postgres-17982305377014
4301bd5154a7f9cf9699189b4716f70f7fb10d79 claude/shard-seconds
2497e396b1546ec0322acb17751dfd4868f08ec5 claude/ship-loop-size
82afd0046e14058553da89c3f6ed541d5b011d12 claude/step8-w1-outside-the-design
c30bec0cc238559e24c96ff8a9e97a5574b5c7f7 claude/three-builds-and-1749-1798471669
a77ef4fd4eb52dba626dce67d887897a2ca95301 claude/timeline-port-build
8041123df5b21b00bf663986acb37e8fd00db7fb claude/timeline-proofs
584346d24347a852419d58761ec561d4357b3823 claude/two-records-person-word-1798471061
5f4ff249753ca74362cc8b585349d149da9f9ada claude/wait-as-told-17982426391340
2f45586fabbdea2aa7c6c5e439885d3580037949 claude/xstate-reference
b23af755facd00d8f5a35ed78aa2f2bef7e445dd claude/yes-of-1523-1798471727
3aed0ae4e009bae1b438fc2786b7150ab5234395 ship-loop/lesson-20261223
3a3045438d31477fab2e3a336adc8104aff332ae ship-loop/lesson-20261227
49aa94eb82e42e509a960092ac5ec2a4442131ef ship-loop/lesson-20261228
b43f12bae8d74e8893a92f63d10325733e38e3e0 ship-loop/lesson-20261229
fa6be1f44f66868a30d7ddecbe86c81299e72c95 x-types-on-main
LIST
n=0
while [ $n -lt ${#refs[@]} ]; do
  git push "${args[@]:$n:40}" "$REMOTE" "${refs[@]:$n:40}" 2>&1 | grep -E 'deleted|rejected|error|fatal|denied'
  n=$((n+40))
done
left=0; now=$(git ls-remote --heads "$REMOTE")
for r in "${refs[@]}"; do if echo "$now" | cut -f2 | grep -qxF "${r#:}"; then echo "still there: ${r#:refs/heads/}"; left=$((left+1)); fi; done
echo "deleted now: $((${#refs[@]}-left)); gone before: $gone; moved and kept: $moved; still there: $left"
rm -rf "$work"
