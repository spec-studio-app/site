/** MOCKUP ONLY: sets data-inview on the node when it scrolls into view. */
export function inview(node: HTMLElement, threshold = 0.4) {
	const io = new IntersectionObserver(
		(entries) => {
			for (const e of entries) if (e.isIntersecting) node.dataset.inview = '';
		},
		{ threshold }
	);
	io.observe(node);
	return { destroy: () => io.disconnect() };
}
