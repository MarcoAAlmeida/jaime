<script setup lang="ts">
definePageMeta({ layout: 'landing' })

useSeoMeta({
  title: 'Music samples and copyright — jaime',
  description: 'Why some notes include short clips of commercial music, and the copyright exceptions they rely on.',
})
</script>

<template>
  <UContainer class="max-w-3xl">
    <UPage>
      <UPageHeader
        title="Music samples and copyright"
        description="Some notes study how recorded music works, and include short clips of commercial songs so you can hear what is being described."
      />

      <UPageBody>
        <div class="flex flex-col gap-8 leading-relaxed">
          <section class="flex flex-col gap-3">
            <h2 class="text-highlighted text-2xl font-bold">
              How clips are used here
            </h2>
            <ul class="list-disc space-y-1.5 pl-5">
              <li>For research and commentary only. This is a personal site, and nothing on it is for sale.</li>
              <li>Usually 15 seconds at most, never more than 30, and only what the note needs. Never the full song, except for Fairuz's “Ya Sahir Al Aynayn” in <ULink to="/voxscope/a-cappella" class="text-(--accent-text) underline">Voxscope</ULink>.</li>
              <li>Each clip names the artist and the recording it comes from.</li>
              <li>Some notes also write out part of a melody as a Strudel pattern, to study it. They name who wrote it.</li>
              <li>The rights stay with their owners.</li>
            </ul>
            <p>
              Music with an open licence is different: it may be here in full. The credit next to it names the
              author and the licence, and says what we changed.
            </p>
          </section>

          <section class="flex flex-col gap-3">
            <h2 class="text-highlighted text-2xl font-bold">
              The exceptions they rely on
            </h2>
            <p>
              <strong class="text-highlighted">Brazil.</strong>{{ ' ' }}
              <ULink to="https://www.planalto.gov.br/ccivil_03/leis/l9610.htm" target="_blank" class="text-(--accent-text) underline">Lei nº 9.610/98, Art. 46</ULink>
              allows quoting passages of any work for study, criticism or polemic, to the extent the purpose
              justifies, naming the author and the source (item III). It also allows short excerpts inside a
              new work when the excerpt is not its main purpose, does not harm the normal exploitation of the
              original, and does not unjustifiably prejudice its authors (item VIII).
            </p>
            <p>
              <strong class="text-highlighted">United States.</strong>{{ ' ' }}
              <ULink to="https://www.copyright.gov/fair-use/" target="_blank" class="text-(--accent-text) underline">Fair use (17 U.S.C. § 107)</ULink>
              names comment, scholarship and research among the uses that may qualify. Four factors are weighed:
              the purpose of the use, including whether it is commercial; the nature of the work; how much of it
              is used; and the effect on its market. Short, non-commercial clips help, but no length is
              automatically safe.
            </p>
          </section>

          <section class="flex flex-col gap-3">
            <h2 class="text-highlighted text-2xl font-bold">
              If a clip is yours
            </h2>
            <p>
              If you own the rights to a recording and want a clip changed or removed,
              <ULink to="https://github.com/MarcoAAlmeida/jaime/issues" target="_blank" class="text-(--accent-text) underline">open an issue on GitHub</ULink>.
            </p>
            <p class="text-muted text-sm">
              This page explains the reasoning behind the clips. It is not legal advice.
            </p>
          </section>
        </div>
      </UPageBody>
    </UPage>
  </UContainer>
</template>
