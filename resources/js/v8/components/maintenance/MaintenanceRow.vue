<template>
	<!-- Fixed columns, so the descriptions of all rows start at the same place. -->
	<div class="grid items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-5 md:min-h-14 md:grid-cols-[13rem_minmax(0,1fr)_minmax(11rem,auto)]">
		<span class="font-semibold break-words text-highlighted capitalize"><slot name="title" /></span>
		<div class="min-w-0 max-w-prose text-toned"><slot /></div>
		<div class="flex flex-wrap items-start gap-2 md:justify-end">
			<slot name="actions" />
		</div>
	</div>
</template>
