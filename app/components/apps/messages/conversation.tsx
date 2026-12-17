import { author } from '@/app/data/author'
import { Avatar } from './avatar'
import { welcomeMessages } from './welcome'

const bubbleClass =
  'phone:max-w-[78%] phone:px-3.5 phone:py-2 w-fit max-w-[70%] rounded-[18px] px-3 py-1.5 wrap-anywhere'

/** The author with a welcome, and the message that is being written. */
export function Conversation({ body }: { body: string }) {
  return (
    <>
      <div className="flex flex-col items-center pb-6 text-center">
        <Avatar size={72} />
        <p className="text-headline pt-2 font-semibold">{author.name}</p>
        <p className="text-subhead text-secondary">{author.role}</p>
      </div>
      <div
        aria-label={`Conversation with ${author.name}`}
        className="space-y-1.5 select-text"
        role="log"
      >
        {welcomeMessages.map((message) => (
          <p
            className={`${bubbleClass} bg-[#e6e6eb] dark:bg-[#38383c]`}
            key={message}
          >
            {message}
          </p>
        ))}
        {body.trim() && (
          <div className="flex flex-col items-end pt-2">
            <p
              className={`${bubbleClass} bg-(--lg-fill) whitespace-pre-wrap text-white`}
            >
              {body}
            </p>
            <p className="text-caption text-secondary pt-1 pr-1">Draft</p>
          </div>
        )}
      </div>
    </>
  )
}
