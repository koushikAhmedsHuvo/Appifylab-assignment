import { FeedComposerSection } from './FeedComposerSection'
import { FeedPostListSection } from './FeedPostListSection'
import { FeedStoriesSection } from './FeedStoriesSection'

export function FeedCenterSection() {
  return (
    <div className="col-xl-6 col-lg-6 col-md-12 col-sm-12">
      <div className="_layout_middle_wrap">
        <div className="_layout_middle_inner">
          <FeedStoriesSection />
          <FeedComposerSection />
          <FeedPostListSection />
        </div>
      </div>
    </div>
  )
}
