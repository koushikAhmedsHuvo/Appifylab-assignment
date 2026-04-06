import { useEffect, useState } from 'react'
import { FeedCenterSection } from '../components/FeedCenterSection'
import { Navbar } from '../../../components/layout/Navbar'
import { FeedLayoutToggle } from '../../../components/ui/FeedLayoutToggle'
import { FeedLeftSidebar } from '../components/FeedLeftSidebar'
import { FeedRightSidebar } from '../components/FeedRightSidebar'

const FEED_THEME_STORAGE_KEY = 'buddy-script-feed-theme'

export function FeedLayout() {
  const [isDarkMode, setIsDarkMode] = useState(false)

  useEffect(() => {
    const savedTheme = window.localStorage.getItem(FEED_THEME_STORAGE_KEY)
    setIsDarkMode(savedTheme === 'dark')
  }, [])

  useEffect(() => {
    window.localStorage.setItem(FEED_THEME_STORAGE_KEY, isDarkMode ? 'dark' : 'light')
  }, [isDarkMode])

  function toggleTheme() {
    setIsDarkMode((current) => !current)
  }

  return (
    <div className={isDarkMode ? '_layout _layout_main_wrapper _dark_wrapper' : '_layout _layout_main_wrapper'}>
      <FeedLayoutToggle isDarkMode={isDarkMode} onToggle={toggleTheme} />
      <div className="_main_layout">
        <Navbar />

        <div className="container _custom_container">
          <div className="_layout_inner_wrap">
            <div className="row">
              <FeedLeftSidebar />
              <FeedCenterSection />
              <FeedRightSidebar />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
